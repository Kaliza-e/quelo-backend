package com.example.movia_backend.service;

import com.example.movia_backend.models.*;
import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.BusRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ScheduleService {

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private BusRepository busRepository;


    public Schedule saveSchedule(Schedule schedule) {
        return scheduleRepository.save(schedule);
    }

    public List<Schedule> getAllSchedules() {
        return scheduleRepository.getSchedulesOrdered();
    }

    public List<Schedule> getSchedulesByRoute(Long routeId) {
        return scheduleRepository.findByRoute_Id(routeId);
    }

    public Optional<Schedule> getScheduleById(Long id) {
        return scheduleRepository.findById(id);
    }

    public void deleteSchedule(Long id) {
        scheduleRepository.deleteById(id);
    }

    public List<Integer> getBookedSeats(Long scheduleId) {
        return scheduleRepository.findBookedSeatsByScheduleId(scheduleId);
    }

    @Transactional
    public boolean decrementAvailableSeats(Long scheduleId, int seatsToBook) {
        Optional<Schedule> optSchedule = scheduleRepository.findByIdWithPessimisticWriteLock(scheduleId);
        if (optSchedule.isPresent()) {
            Schedule schedule = optSchedule.get();
            if (schedule.getAvailableSeats() != null && schedule.getAvailableSeats() >= seatsToBook) {
                schedule.setAvailableSeats(schedule.getAvailableSeats() - seatsToBook);
                scheduleRepository.save(schedule);
                return true;
            }
        }
        return false;
    }
}