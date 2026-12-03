package com.dailyzaika.controller;

import com.dailyzaika.dto.MenuItemResponse;
import com.dailyzaika.service.MenuService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    /** Public menu: active items only, grouped by category. */
    @GetMapping
    public Map<String, List<MenuItemResponse>> listPublicMenu() {
        return menuService.listPublicMenu();
    }
}
