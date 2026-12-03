package com.dailyzaika.repository;

import com.dailyzaika.model.MenuCategory;
import com.dailyzaika.model.MenuItem;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findByActiveTrueOrderByCategoryAscDisplayOrderAscNameAsc();

    List<MenuItem> findAllByOrderByCategoryAscDisplayOrderAscNameAsc();

    List<MenuItem> findByCategoryOrderByDisplayOrderAscNameAsc(MenuCategory category);

    boolean existsBySourceSuggestionId(Long sourceSuggestionId);

    Optional<MenuItem> findBySourceSuggestionId(Long sourceSuggestionId);

    long countByActiveTrue();
}
