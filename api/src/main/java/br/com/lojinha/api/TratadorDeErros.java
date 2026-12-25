package br.com.lojinha.api;

import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Todo pedido recusado volta como 400 com { "mensagem": "..." }, que a loja mostra ao cliente.
@RestControllerAdvice
public class TratadorDeErros {
    public record Erro(String mensagem) {
    }

    @ExceptionHandler
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Erro dadosInvalidos(MethodArgumentNotValidException erro) {
        return new Erro(erro.getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .distinct()
                .sorted()
                .collect(Collectors.joining(" ")));
    }

    @ExceptionHandler
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Erro formatoInvalido(HttpMessageNotReadableException erro) {
        return new Erro("Não foi possível ler o pedido.");
    }

    @ExceptionHandler
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Erro pedidoInvalido(PedidoInvalidoException erro) {
        return new Erro(erro.getMessage());
    }
}
