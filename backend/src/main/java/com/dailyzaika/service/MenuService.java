package com.dailyzaika.service;

import com.dailyzaika.dto.AddSuggestionToMenuRequest;
import com.dailyzaika.dto.CreateMenuItemRequest;
import com.dailyzaika.dto.MenuItemResponse;
import com.dailyzaika.dto.UpdateMenuItemRequest;
import com.dailyzaika.model.DishSuggestion;
import com.dailyzaika.model.MenuCategory;
import com.dailyzaika.model.MenuItem;
import com.dailyzaika.model.SuggestionStatus;
import com.dailyzaika.repository.DishSuggestionRepository;
import com.dailyzaika.repository.MenuItemRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;
    private final DishSuggestionRepository suggestionRepository;

    public MenuService(
            MenuItemRepository menuItemRepository,
            DishSuggestionRepository suggestionRepository) {
        this.menuItemRepository = menuItemRepository;
        this.suggestionRepository = suggestionRepository;
    }

    public Map<String, List<MenuItemResponse>> listPublicMenu() {
        List<MenuItem> items = menuItemRepository.findByActiveTrueOrderByCategoryAscDisplayOrderAscNameAsc();
        Map<String, List<MenuItemResponse>> grouped = emptyGroupedMenu();
        for (MenuItem item : items) {
            grouped.get(item.getCategory().name()).add(MenuItemResponse.publicView(item));
        }
        return grouped;
    }

    public List<MenuItemResponse> listAdminMenu() {
        return menuItemRepository.findAllByOrderByCategoryAscDisplayOrderAscNameAsc().stream()
                .map(MenuItemResponse::from)
                .toList();
    }

    @Transactional
    public MenuItemResponse create(CreateMenuItemRequest req) {
        MenuItem item = new MenuItem();
        applyCreateFields(item, req);
        return MenuItemResponse.from(menuItemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse update(Long id, UpdateMenuItemRequest req) {
        MenuItem item = requireMenuItem(id);
        item.setName(req.name().trim());
        item.setDescription(blankToEmpty(req.description()));
        item.setCategory(req.category());
        item.setActive(Boolean.TRUE.equals(req.active()));
        item.setDisplayOrder(req.displayOrder() == null ? 0 : req.displayOrder());
        item.setImageUrl(blankToEmpty(req.imageUrl()));
        return MenuItemResponse.from(menuItemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse setActive(Long id, boolean active) {
        MenuItem item = requireMenuItem(id);
        item.setActive(active);
        return MenuItemResponse.from(menuItemRepository.save(item));
    }

    @Transactional
    public void delete(Long id) {
        if (!menuItemRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found.");
        }
        menuItemRepository.deleteById(id);
    }

    @Transactional
    public MenuItemResponse addSuggestionToMenu(Long suggestionId, AddSuggestionToMenuRequest req) {
        DishSuggestion suggestion = suggestionRepository.findById(suggestionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Suggestion not found."));

        if (suggestion.getStatus() == SuggestionStatus.REJECTED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Rejected suggestions cannot be added to the menu.");
        }
        if (suggestion.getStatus() == SuggestionStatus.ADDED
                || menuItemRepository.existsBySourceSuggestionId(suggestionId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This suggestion has already been added to the menu.");
        }

        MenuItem item = new MenuItem();
        item.setName(req.name().trim());
        item.setDescription(blankToEmpty(
                req.description() != null ? req.description() : suggestion.getDetails()));
        item.setCategory(req.category());
        item.setActive(true);
        item.setDisplayOrder(req.displayOrder() == null ? nextDisplayOrder(req.category()) : req.displayOrder());
        item.setImageUrl(blankToEmpty(req.imageUrl()));
        item.setSourceSuggestionId(suggestionId);

        MenuItem saved = menuItemRepository.save(item);
        suggestion.setStatus(SuggestionStatus.ADDED);
        suggestionRepository.save(suggestion);
        return MenuItemResponse.from(saved);
    }

    public static MenuCategory categoryFromMealType(com.dailyzaika.model.MealType mealType) {
        return switch (mealType) {
            case BREAKFAST -> MenuCategory.BREAKFAST;
            case LUNCH -> MenuCategory.LUNCH;
            case DINNER -> MenuCategory.DINNER;
        };
    }

    private void applyCreateFields(MenuItem item, CreateMenuItemRequest req) {
        item.setName(req.name().trim());
        item.setDescription(blankToEmpty(req.description()));
        item.setCategory(req.category());
        item.setActive(req.active() == null || Boolean.TRUE.equals(req.active()));
        item.setDisplayOrder(req.displayOrder() == null ? nextDisplayOrder(req.category()) : req.displayOrder());
        item.setImageUrl(blankToEmpty(req.imageUrl()));
    }

    private int nextDisplayOrder(MenuCategory category) {
        return menuItemRepository.findByCategoryOrderByDisplayOrderAscNameAsc(category).stream()
                .mapToInt(MenuItem::getDisplayOrder)
                .max()
                .orElse(0)
                + 1;
    }

    private MenuItem requireMenuItem(Long id) {
        return menuItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found."));
    }

    private static String blankToEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    private static Map<String, List<MenuItemResponse>> emptyGroupedMenu() {
        Map<String, List<MenuItemResponse>> grouped = new LinkedHashMap<>();
        for (MenuCategory category : MenuCategory.values()) {
            grouped.put(category.name(), new java.util.ArrayList<>());
        }
        return grouped;
    }
}
