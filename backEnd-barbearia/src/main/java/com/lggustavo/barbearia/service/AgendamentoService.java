package com.lggustavo.barbearia.service;

import com.lggustavo.barbearia.dto.request.AgendamentoBalcaoRequestDTO;
import com.lggustavo.barbearia.dto.request.AgendamentoRequestDTO;
import com.lggustavo.barbearia.dto.response.AgendamentoResponseDTO;
import com.lggustavo.barbearia.dto.response.GradeResponseDTO;
import com.lggustavo.barbearia.exception.AgendamentoJaCanceladoException;
import com.lggustavo.barbearia.exception.HorarioIndisponivelException;
import com.lggustavo.barbearia.exception.RecursoNaoEncontradoException;
import com.lggustavo.barbearia.mapper.AgendamentoMapper;
import com.lggustavo.barbearia.model.*;
import com.lggustavo.barbearia.repository.AgendamentoRepository;
import com.lggustavo.barbearia.repository.BarbeiroRepository;
import com.lggustavo.barbearia.repository.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;



@Service
@Transactional(readOnly = true)
public class AgendamentoService {

    private static final LocalTime ABERTURA = LocalTime.of(8, 0);
    private static final LocalTime INICIO_ALMOCO = LocalTime.of(12, 0);
    private static final LocalTime FIM_ALMOCO = LocalTime.of(13, 0);
    private static final LocalTime FECHAMENTO = LocalTime.of(21, 0);
    private static final int DURACAO_MINUTOS = 40;
    private static final ZoneId FUSO = ZoneId.of("America/Fortaleza");
    private static final int MAX_DIAS_ANTECEDENCIA = 15;

    private final AgendamentoRepository agendamentoRepository;
    private final BarbeiroRepository barbeiroRepository;
    private final ClienteRepository clienteRepository;
    private final AgendamentoMapper agendamentoMapper;

    public AgendamentoService(AgendamentoRepository agendamentoRepository,
                              BarbeiroRepository barbeiroRepository,
                              ClienteRepository clienteRepository,
                              AgendamentoMapper agendamentoMapper) {
        this.agendamentoRepository = agendamentoRepository;
        this.barbeiroRepository = barbeiroRepository;
        this.clienteRepository = clienteRepository;
        this.agendamentoMapper = agendamentoMapper;
    }

    // ---------- Consultas ----------

    public List<LocalTime> horariosLivres(Long barbeiroId, LocalDate data) {
        return calcularHorariosLivres(barbeiroId, data, OrigemAgendamento.ONLINE);
    }

    public List<LocalTime> horariosLivresPresencial(Long barbeiroId, LocalDate data) {
        return calcularHorariosLivres(barbeiroId, data, OrigemAgendamento.BALCAO);
    }

    public GradeResponseDTO grade() {
        return new GradeResponseDTO(gerarGradeDeHorarios(), DURACAO_MINUTOS);
    }

    public List<AgendamentoResponseDTO> listarPorData(LocalDate data) {
        return agendamentoRepository
                .findByDataHoraBetweenAndStatusOrderByDataHora(
                        data.atStartOfDay(), data.plusDays(1).atStartOfDay(), StatusAgendamento.AGENDADO)
                .stream()
                .map(agendamentoMapper::toResponse)
                .toList();
    }

    // ---------- Operações que gravam ----------

    @Transactional
    public AgendamentoResponseDTO criar(AgendamentoRequestDTO request) {
        return registrar(request.barbeiroId(), request.nomeCliente(), request.telefoneCliente(),
                request.dataHora(), OrigemAgendamento.ONLINE);
    }

    @Transactional
    public AgendamentoResponseDTO criarPresencial(AgendamentoBalcaoRequestDTO request) {
        return registrar(request.barbeiroId(), request.nomeCliente(), request.telefoneCliente(),
                request.dataHora(), OrigemAgendamento.BALCAO);
    }

    @Transactional
    public AgendamentoResponseDTO cancelar(Long id) {
        Agendamento agendamento = agendamentoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Agendamento não encontrado com id " + id));

        if (agendamento.getStatus() == StatusAgendamento.CANCELADO) {
            throw new AgendamentoJaCanceladoException(
                    "Este agendamento já está cancelado e o horário está disponível para novos agendamentos.");
        }

        agendamento.setStatus(StatusAgendamento.CANCELADO);
        return agendamentoMapper.toResponse(agendamento);
    }

    @Transactional
    public AgendamentoResponseDTO remarcar(Long id, LocalDateTime novaDataHora) {
        Agendamento agendamento = agendamentoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Agendamento não encontrado com id " + id));

        if (agendamento.getStatus() == StatusAgendamento.CANCELADO) {
            throw new AgendamentoJaCanceladoException(
                    "Este agendamento está cancelado e não pode ser remarcado.");
        }
        if (agendamento.getDataHora().equals(novaDataHora)) {
            throw new HorarioIndisponivelException("O agendamento já está neste horário.");
        }

        validarGrade(novaDataHora);
        validarMomento(novaDataHora, OrigemAgendamento.BALCAO);
        validarAntecedencia(novaDataHora);

        agendamentoRepository
                .findByBarbeiroIdAndDataHora(agendamento.getBarbeiro().getId(), novaDataHora)
                .ifPresent(this::liberarDestino);

        agendamento.setDataHora(novaDataHora);
        return agendamentoMapper.toResponse(agendamentoRepository.saveAndFlush(agendamento));
    }

    // ---------- Núcleo compartilhado ----------

    private AgendamentoResponseDTO registrar(Long barbeiroId, String nome, String telefone,
                                             LocalDateTime dataHora, OrigemAgendamento origem) {
        Barbeiro barbeiro = buscarBarbeiro(barbeiroId);

        validarGrade(dataHora);
        validarMomento(dataHora, origem);
        validarAntecedencia(dataHora);

        Cliente cliente = buscarOuCriarCliente(nome, telefone);

        Agendamento agendamento = agendamentoRepository
                .findByBarbeiroIdAndDataHora(barbeiro.getId(), dataHora)
                .map(existente -> reaproveitarCancelado(existente, cliente, origem))
                .orElseGet(() -> agendamentoMapper.toEntity(barbeiro, cliente, dataHora, origem));

        return agendamentoMapper.toResponse(agendamentoRepository.save(agendamento));
    }

    private List<LocalTime> calcularHorariosLivres(Long barbeiroId, LocalDate data, OrigemAgendamento origem) {
        buscarBarbeiro(barbeiroId);

        if (data.isAfter(LocalDate.now(FUSO).plusDays(MAX_DIAS_ANTECEDENCIA))) {
            return List.of();
        }

        Set<LocalTime> ocupados = agendamentoRepository
                .findByBarbeiroIdAndDataHoraBetweenAndStatus(
                        barbeiroId, data.atStartOfDay(), data.plusDays(1).atStartOfDay(),
                        StatusAgendamento.AGENDADO)
                .stream()
                .map(agendamento -> agendamento.getDataHora().toLocalTime())
                .collect(Collectors.toSet());

        return gerarGradeDeHorarios().stream()
                .filter(horario -> !ocupados.contains(horario))
                .filter(horario -> momentoPermitido(data.atTime(horario), origem))
                .toList();
    }

    private Barbeiro buscarBarbeiro(Long id) {
        return barbeiroRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Barbeiro não encontrado com id " + id));
    }

    private List<LocalTime> gerarGradeDeHorarios() {
        List<LocalTime> grade = new ArrayList<>();
        adicionarPeriodo(grade, ABERTURA, INICIO_ALMOCO);
        adicionarPeriodo(grade, FIM_ALMOCO, FECHAMENTO);
        return grade;
    }

    private void adicionarPeriodo(List<LocalTime> grade, LocalTime inicio, LocalTime fim) {
        LocalTime atual = inicio;
        while (!atual.plusMinutes(DURACAO_MINUTOS).isAfter(fim)) {
            grade.add(atual);
            atual = atual.plusMinutes(DURACAO_MINUTOS);
        }
    }

    private void validarGrade(LocalDateTime dataHora) {
        if (!gerarGradeDeHorarios().contains(dataHora.toLocalTime())) {
            throw new HorarioIndisponivelException(
                    "Horário fora do expediente ou fora da grade de " + DURACAO_MINUTOS + " minutos.");
        }
    }

    private boolean momentoPermitido(LocalDateTime dataHora, OrigemAgendamento origem) {
        LocalDateTime agora = LocalDateTime.now(FUSO);
        if (origem == OrigemAgendamento.ONLINE) {
            return dataHora.isAfter(agora);
        }
        return dataHora.plusMinutes(DURACAO_MINUTOS).isAfter(agora);
    }

    private void validarMomento(LocalDateTime dataHora, OrigemAgendamento origem) {
        if (!momentoPermitido(dataHora, origem)) {
            String mensagem = origem == OrigemAgendamento.ONLINE
                    ? "Não é possível agendar um horário que já passou."
                    : "Este horário já terminou.";
            throw new HorarioIndisponivelException(mensagem);
        }
    }

    private Cliente buscarOuCriarCliente(String nome, String telefone) {
        boolean temTelefone = telefone != null && !telefone.isBlank();

        Cliente cliente = temTelefone
                ? clienteRepository.findByTelefone(telefone).orElseGet(Cliente::new)
                : new Cliente();

        cliente.setNome(nome.trim());
        cliente.setTelefone(temTelefone ? telefone : null);
        return clienteRepository.save(cliente);
    }

    private Agendamento reaproveitarCancelado(Agendamento existente, Cliente cliente, OrigemAgendamento origem) {
        if (existente.getStatus() == StatusAgendamento.AGENDADO) {
            throw new HorarioIndisponivelException("Este horário já está ocupado.");
        }
        existente.setCliente(cliente);
        existente.setOrigem(origem);
        existente.setStatus(StatusAgendamento.AGENDADO);
        return existente;
    }

    private void validarAntecedencia(LocalDateTime dataHora) {
        LocalDate limite = LocalDate.now(FUSO).plusDays(MAX_DIAS_ANTECEDENCIA);
        if (dataHora.toLocalDate().isAfter(limite)) {
            throw new HorarioIndisponivelException(
                    "Só é possível agendar com até " + MAX_DIAS_ANTECEDENCIA + " dias de antecedência.");
        }
    }

    private void liberarDestino(Agendamento destino) {
        if (destino.getStatus() == StatusAgendamento.AGENDADO) {
            throw new HorarioIndisponivelException("O horário de destino já está ocupado.");
        }
        agendamentoRepository.delete(destino);
        agendamentoRepository.flush();
    }
}