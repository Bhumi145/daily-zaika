package com.dailyzaika.repository;

import com.dailyzaika.model.CustomerFeedback;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerFeedbackRepository extends JpaRepository<CustomerFeedback, Long> {
    List<CustomerFeedback> findAllByOrderByCreatedAtDesc();

    List<CustomerFeedback> findTop12ByOrderByCreatedAtDesc();
}
