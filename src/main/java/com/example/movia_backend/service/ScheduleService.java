package com.example.movia_backend.service;

import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.repository.BusRepository;
import com.example.movia_backend.repository.RouteRepository;
import com.example.movia_backend.repository.ScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ScheduleService {
    @Autowired
    private ScheduleRepository scheduleRepository;

    public Schedule saveSchedule(Schedule schedule) {
        return scheduleRepository.save(schedule);
    }

    public List<Schedule> getAllSchedules() {
        return scheduleRepository.findAll();
    }

}
