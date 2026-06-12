package com.example.movia_backend.controllers;

import com.example.movia_backend.models.*;
import com.example.movia_backend.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminControllerTest {

    @Mock
    private BusRepository busRepository;

    @Mock
    private RouteRepository routeRepository;

    @Mock
    private ScheduleRepository scheduleRepository;

    @Mock
    private DriverRepository driverRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AdminController adminController;


    @Test
    void createBus() {

        Bus bus = new Bus();
        bus.setPlateNumber("RAB123A");
        when(busRepository.save(bus)).thenReturn(bus);

        Bus result = adminController.createBus(bus);

        assertNotNull(result);
        assertEquals("RAB123A", result.getPlateNumber());

        verify(busRepository).save(bus);
    }


    @Test
    void getAllBuses() {

        List<Bus> buses = List.of(
                new Bus(),
                new Bus()
        );

        when(busRepository.findAll()).thenReturn(buses);

        List<Bus> result = adminController.getAllBuses();

        assertEquals(2, result.size());

        verify(busRepository).findAll();
    }

    @Test
    void deleteBus() {

        adminController.deleteBus(1L);

        verify(busRepository).deleteById(1L);
    }

    @Test
    void createRoute() {

        Route route = new Route();

        when(routeRepository.save(route))
                .thenReturn(route);

        Route result =
                adminController.createRoute(route);

        assertNotNull(result);

        verify(routeRepository).save(route);
    }

    @Test
    void getRoutes() {

        List<Route> routes =
                List.of(new Route(), new Route());

        when(routeRepository.findAll())
                .thenReturn(routes);

        List<Route> result =
                adminController.getRoutes();

        assertEquals(2, result.size());

        verify(routeRepository).findAll();
    }

    @Test
    void getSchedules() {

        List<Schedule> schedules =
                List.of(new Schedule(), new Schedule());

        when(scheduleRepository.findAll())
                .thenReturn(schedules);

        List<Schedule> result =
                adminController.getSchedules();

        assertEquals(2, result.size());

        verify(scheduleRepository).findAll();
    }

    @Test
    void getUsers() {

        List<User> users =
                List.of(new User(), new User());

        when(userRepository.findAll())
                .thenReturn(users);

        List<User> result =
                adminController.getUsers();

        assertEquals(2, result.size());

        verify(userRepository).findAll();
    }

    @Test
    void createSchedule() {

        Bus bus = new Bus();
        bus.setId(1L);

        Route route = new Route();
        route.setId(1L);

        Driver driver = new Driver();
        driver.setId(1L);

        Schedule schedule = new Schedule();
        schedule.setBus(bus);
        schedule.setRoute(route);
        schedule.setDriver(driver);

        when(busRepository.findById(1L))
                .thenReturn(Optional.of(bus));

        when(routeRepository.findById(1L))
                .thenReturn(Optional.of(route));

        when(driverRepository.findById(1L))
                .thenReturn(Optional.of(driver));

        when(scheduleRepository.save(schedule))
                .thenReturn(schedule);

        Schedule result =
                adminController.createSchedule(schedule);

        assertNotNull(result);

        verify(busRepository).findById(1L);
        verify(routeRepository).findById(1L);
        verify(driverRepository).findById(1L);
        verify(scheduleRepository).save(schedule);
    };
}