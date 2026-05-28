package com.example.movia_backend.repository;

import com.example.movia_backend.models.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PaymentRepository
        extends JpaRepository<Payment, Long> {

    // DERIVED
    List<Payment> findByStatus(String status);

    // JPQL
    @Query("""
      SELECT p FROM Payment p
      WHERE p.amount > :amount
    """)
    List<Payment> getLargePayments(Double amount);

    // NATIVE
    @Query(
            value = """
        SELECT * FROM payments
        ORDER BY amount DESC
      """,
            nativeQuery = true
    )
    List<Payment> highestPayments();
}