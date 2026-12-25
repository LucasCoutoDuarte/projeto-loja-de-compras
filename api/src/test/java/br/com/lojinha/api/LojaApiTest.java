package br.com.lojinha.api;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItem;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

// Sobe a aplicação inteira com um banco em memória, separado do banco de verdade.
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:testes",
        "spring.security.user.password=senha-de-teste"
})
@AutoConfigureMockMvc
class LojaApiTest {
    private static final String ENTREGA = """
            {"nome":"Ana Souza","email":"ana@exemplo.com","telefone":"(11) 91234-5678","cep":"01001-000",
             "rua":"Praça da Sé","numero":"10","complemento":"","bairro":"Sé","cidade":"São Paulo","uf":"SP"}""";
    private static final String DOIS_IPHONES = """
            [{"codigo":"23454356","quantidade":2}]""";

    @Autowired
    private MockMvc api;
    @Autowired
    private JdbcTemplate banco;

    @BeforeEach
    void limparPedidos() {
        banco.update("DELETE FROM item_pedido");
        banco.update("DELETE FROM pedido");
    }

    private ResultActions enviar(String itens, String entrega) throws Exception {
        return api.perform(post("/api/pedidos").contentType(MediaType.APPLICATION_JSON)
                .content("{\"itens\":" + itens + ",\"entrega\":" + entrega + "}"));
    }

    private int pedidosNoBanco() {
        return banco.queryForObject("SELECT COUNT(*) FROM pedido", Integer.class);
    }

    @Test
    void listaOsProdutosSemSenha() throws Exception {
        api.perform(get("/api/produtos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[*].cor", hasItem("Meia-Noite")));
    }

    @Test
    void calculaOTotalEGuardaOPedido() throws Exception {
        enviar("""
                [{"codigo":"23454356","quantidade":2},{"codigo":"23454563","quantidade":1}]""", ENTREGA)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalCentavos").value(1219700))
                .andExpect(jsonPath("$.itens[0].totalCentavos").value(859800))
                .andExpect(jsonPath("$.entrega.cidade").value("São Paulo"));
        assertEquals(1219700, banco.queryForObject("SELECT total_centavos FROM pedido", Long.class));
        assertEquals(2, banco.queryForObject("SELECT COUNT(*) FROM item_pedido", Integer.class));
    }

    @Test
    void ignoraOPrecoEnviadoPeloNavegador() throws Exception {
        enviar("""
                [{"codigo":"23454356","quantidade":1,"precoCentavos":1,"totalCentavos":1}]""", ENTREGA)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalCentavos").value(429900));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "[]",
            "null",
            "[null]",
            "[{\"codigo\":\"23454356\",\"quantidade\":0}]",
            "[{\"codigo\":\"23454356\",\"quantidade\":-1}]",
            "[{\"codigo\":\"23454356\",\"quantidade\":1000}]",
            "[{\"codigo\":\"nao-existe\",\"quantidade\":1}]",
            "[{\"codigo\":\"23454356\",\"quantidade\":1},{\"codigo\":\"23454356\",\"quantidade\":1}]",
            "\"texto\""
    })
    void recusaItensInvalidosSemGravarNada(String itens) throws Exception {
        enviar(itens, ENTREGA).andExpect(status().isBadRequest()).andExpect(jsonPath("$.mensagem").isNotEmpty());
        assertEquals(0, pedidosNoBanco());
    }

    @Test
    void recusaEntregaIncompletaEDizOQueFalta() throws Exception {
        enviar(DOIS_IPHONES, ENTREGA.replace("01001-000", "0100").replace("Ana Souza", "Ana"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Informe o CEP com 8 números. Informe o nome e o sobrenome."));
        enviar(DOIS_IPHONES, "null").andExpect(status().isBadRequest());
        enviar(DOIS_IPHONES, "{}").andExpect(status().isBadRequest());
        assertEquals(0, pedidosNoBanco());
    }

    @Test
    void soOVendedorVeOsPedidos() throws Exception {
        enviar(DOIS_IPHONES, ENTREGA).andExpect(status().isCreated());
        api.perform(get("/api/pedidos")).andExpect(status().isUnauthorized());
        api.perform(get("/vendedor.html")).andExpect(status().isUnauthorized());
        api.perform(get("/api/pedidos").with(httpBasic("vendedor", "errada"))).andExpect(status().isUnauthorized());
        api.perform(get("/api/pedidos").with(httpBasic("vendedor", "senha-de-teste")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].itens[0].quantidade").value(2))
                .andExpect(jsonPath("$[0].entrega.nome").value("Ana Souza"));
    }

    @Test
    void mostraOsPedidosMaisNovosPrimeiro() throws Exception {
        enviar(DOIS_IPHONES, ENTREGA);
        enviar(DOIS_IPHONES, ENTREGA.replace("Ana Souza", "Bia Lima"));
        api.perform(get("/api/pedidos").with(httpBasic("vendedor", "senha-de-teste")))
                .andExpect(jsonPath("$[0].entrega.nome").value("Bia Lima"))
                .andExpect(jsonPath("$[1].entrega.nome").value("Ana Souza"));
    }

    @Test
    void umPedidoAntigoNaoMudaQuandoOPrecoMuda() throws Exception {
        enviar(DOIS_IPHONES, ENTREGA);
        banco.update("UPDATE produto SET preco_centavos = 1 WHERE codigo = '23454356'");
        try {
            api.perform(get("/api/pedidos").with(httpBasic("vendedor", "senha-de-teste")))
                    .andExpect(jsonPath("$[0].totalCentavos").value(859800))
                    .andExpect(jsonPath("$[0].itens[0].totalCentavos").value(859800));
        } finally {
            banco.update("UPDATE produto SET preco_centavos = 429900 WHERE codigo = '23454356'");
        }
    }

    @Test
    void entregaALojaPeloMesmoServidor() throws Exception {
        api.perform(get("/index.html"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Lojinha da Unidade")));
    }
}
