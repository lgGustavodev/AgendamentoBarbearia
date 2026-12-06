package com.lggustavo.barbearia.config;




import com.lggustavo.barbearia.model.Barbeiro;
import com.lggustavo.barbearia.repository.BarbeiroRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CargaInicial implements CommandLineRunner {

    private final BarbeiroRepository barbeiroRepository;

    public CargaInicial(BarbeiroRepository barbeiroRepository) {
        this.barbeiroRepository = barbeiroRepository;
    }

    @Override
    public void run(String... args) {
        if (barbeiroRepository.count() == 0) {
            Barbeiro carlos = new Barbeiro();
            carlos.setNome("Carlos");

            Barbeiro rafael = new Barbeiro();
            rafael.setNome("Rafael");

            barbeiroRepository.saveAll(List.of(carlos, rafael));
        }
    }
}