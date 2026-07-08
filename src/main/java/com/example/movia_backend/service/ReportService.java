package com.example.movia_backend.service;

import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReportService {

    @Autowired
    private TicketRepository ticketRepository;

    public String generateDailyReport() {
        return generateCsvReport();
    }

    public String generateWeeklyReport() {
        return generateCsvReport();
    }

    public String generateMonthlyReport() {
        return generateCsvReport();
    }

    private String generateCsvReport() {
        List<Ticket> tickets = ticketRepository.findAll();
        StringBuilder csv = new StringBuilder("TicketID,Passenger,Route,Date,Fare,Status\n");
        for (Ticket t : tickets) {
            String routeName = (t.getSchedule() != null && t.getSchedule().getRoute() != null)
                    ? t.getSchedule().getRoute().getDepartureLocation() + "-" + t.getSchedule().getRoute().getDestinationLocation()
                    : "N/A";
            String passenger = (t.getPassenger() != null) ? t.getPassenger().getUsername() : "N/A";
            csv.append(t.getId()).append(",")
               .append(passenger).append(",")
               .append(routeName).append(",")
               .append(t.getBookingTime()).append(",")
               .append(t.getFare()).append(",")
               .append(t.getStatus()).append("\n");
        }
        return csv.toString();
    }
}
