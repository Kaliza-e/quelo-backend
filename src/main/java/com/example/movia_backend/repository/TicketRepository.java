package com.example.movia_backend.repository;

import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.models.Schedule;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketRepository
        extends JpaRepository<Ticket, Long> {

    List<Ticket> findBySchedule(Schedule schedule);

    Integer countByScheduleId(Long scheduleId);

    List<Ticket> findByPassengerId(Long passengerId);
}