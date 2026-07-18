package com.example.movia_backend.repository;

import com.example.movia_backend.models.BusCompany;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BusCompanyRepository extends JpaRepository<BusCompany, Long> {
    Optional<BusCompany> findByName(String name);
    List<BusCompany> findByIsActiveTrue();
    boolean existsByName(String name);
}
