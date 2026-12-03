package com.dailyzaika.config;

import com.dailyzaika.model.MenuCategory;
import com.dailyzaika.model.MenuItem;
import com.dailyzaika.repository.MenuItemRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds the initial public menu once when the table is empty, matching the previous hardcoded menu.
 */
@Component
public class MenuDataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(MenuDataSeeder.class);

    private final MenuItemRepository menuItemRepository;

    public MenuDataSeeder(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (menuItemRepository.count() > 0) {
            return;
        }

        List<MenuItem> seed = List.of(
                item("Pyaj Ka Bhajiya", MenuCategory.BREAKFAST, 1),
                item("Maggie", MenuCategory.BREAKFAST, 2),
                item("Aalu Paratha", MenuCategory.BREAKFAST, 3),
                item("Aalu Bada", MenuCategory.BREAKFAST, 4),
                item("Idli with Sambar", MenuCategory.BREAKFAST, 5),
                item("Samosa", MenuCategory.BREAKFAST, 6),
                item("Poha", MenuCategory.BREAKFAST, 7),
                item("4 Roti OR 3 Roti + Rice", MenuCategory.LUNCH, 1),
                item("1 Seasonal Sabzi", MenuCategory.LUNCH, 2),
                item("Dal", MenuCategory.LUNCH, 3),
                item("Rice", MenuCategory.LUNCH, 4),
                item("Salad / Pickle", MenuCategory.LUNCH, 5),
                item("4 Roti", MenuCategory.DINNER, 1),
                item("1 Seasonal Sabzi", MenuCategory.DINNER, 2),
                item("Dal / Kadhi / Chole (rotational)", MenuCategory.DINNER, 3),
                item("Rice (optional)", MenuCategory.DINNER, 4),
                item("Salad / Pickle", MenuCategory.DINNER, 5),
                item("Special Paneer Sabzi", MenuCategory.SUNDAY_SPECIAL, 1),
                item("One special sweet (Kheer / Halwa / Seasonal Sweet)", MenuCategory.SUNDAY_SPECIAL, 2)
        );

        menuItemRepository.saveAll(seed);
        log.info("Seeded {} initial menu items", seed.size());
    }

    private static MenuItem item(String name, MenuCategory category, int order) {
        MenuItem menuItem = new MenuItem();
        menuItem.setName(name);
        menuItem.setDescription("");
        menuItem.setCategory(category);
        menuItem.setActive(true);
        menuItem.setDisplayOrder(order);
        menuItem.setImageUrl("");
        return menuItem;
    }
}
