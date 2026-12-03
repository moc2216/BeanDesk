use tauri::menu::{IsMenuItem, Menu, MenuItemBuilder, MenuItemKind, PredefinedMenuItem, Submenu};
use tauri::{AppHandle, Wry};

/// Report pages in the same order as `web/src/app-pages.ts`.
pub(crate) const REPORT_PATHS: [&str; 8] = [
    "/",
    "/trial-balance",
    "/balance-sheet",
    "/income-statement",
    "/cash-flow",
    "/journal",
    "/documents",
    "/query",
];

struct Labels {
    view: &'static str,
    zoom_in: &'static str,
    zoom_out: &'static str,
    actual: &'static str,
    refresh: &'static str,
    settings: &'static str,
    reports: &'static str,
    pages: [&'static str; REPORT_PATHS.len()],
}

fn labels(locales: &[String]) -> Labels {
    let chinese = locales.iter().any(|tag| {
        tag.split(['-', '_'])
            .next()
            .is_some_and(|primary| primary.eq_ignore_ascii_case("zh"))
    });
    if chinese {
        Labels {
            view: "显示",
            zoom_in: "放大",
            zoom_out: "缩小",
            actual: "实际大小",
            refresh: "刷新",
            settings: "设置…",
            reports: "报表",
            pages: [
                "总览",
                "试算平衡表",
                "资产负债表",
                "利润表",
                "现金流量表",
                "日记账",
                "凭证",
                "BQL 查询",
            ],
        }
    } else {
        Labels {
            view: "View",
            zoom_in: "Zoom In",
            zoom_out: "Zoom Out",
            actual: "Actual Size",
            refresh: "Refresh",
            settings: "Settings…",
            reports: "Reports",
            pages: [
                "Overview",
                "Trial Balance",
                "Balance Sheet",
                "Income Statement",
                "Cash Flow",
                "Journal",
                "Documents",
                "BQL Query",
            ],
        }
    }
}

/// Replace the stock View menu with one that also carries the UI zoom and
/// refresh commands, and add a Reports menu that mirrors the in-app navigation.
pub(crate) fn install(app: &AppHandle, locales: &[String]) -> tauri::Result<()> {
    let labels = labels(locales);
    let zoom_in = MenuItemBuilder::with_id("ui_zoom_in", labels.zoom_in)
        .accelerator("CmdOrCtrl+=")
        .build(app)?;
    let zoom_out = MenuItemBuilder::with_id("ui_zoom_out", labels.zoom_out)
        .accelerator("CmdOrCtrl+-")
        .build(app)?;
    let actual = MenuItemBuilder::with_id("ui_zoom_reset", labels.actual)
        .accelerator("CmdOrCtrl+0")
        .build(app)?;
    let refresh = MenuItemBuilder::with_id("refresh", labels.refresh)
        .accelerator("CmdOrCtrl+R")
        .build(app)?;
    let separator = PredefinedMenuItem::separator(app)?;
    let fullscreen = PredefinedMenuItem::fullscreen(app, None)?;
    let settings = MenuItemBuilder::with_id("open_settings", labels.settings)
        .accelerator("CmdOrCtrl+,")
        .build(app)?;

    let view_items: Vec<&dyn IsMenuItem<Wry>> = vec![
        &zoom_in,
        &zoom_out,
        &actual,
        &separator,
        &refresh,
        &fullscreen,
    ];
    let view = Submenu::with_items(app, labels.view, true, &view_items)?;

    let mut page_items = Vec::with_capacity(REPORT_PATHS.len());
    for (index, label) in labels.pages.iter().enumerate() {
        page_items.push(
            MenuItemBuilder::with_id(format!("nav_{index}"), *label)
                .accelerator(format!("CmdOrCtrl+{}", index + 1))
                .build(app)?,
        );
    }
    let page_refs: Vec<&dyn IsMenuItem<Wry>> = page_items
        .iter()
        .map(|item| item as &dyn IsMenuItem<Wry>)
        .collect();
    let reports = Submenu::with_items(app, labels.reports, true, &page_refs)?;

    let menu = Menu::default(app)?;
    replace_submenu(&menu, "View", &view)?;
    insert_before(&menu, "Window", &reports)?;

    #[cfg(target_os = "macos")]
    {
        let items = menu.items()?;
        if let Some(MenuItemKind::Submenu(app_menu)) = items.first() {
            app_menu.insert(&settings, 1)?;
        }
    }
    app.set_menu(menu)?;
    Ok(())
}

fn replace_submenu(menu: &Menu<Wry>, title: &str, replacement: &Submenu<Wry>) -> tauri::Result<()> {
    let items = menu.items()?;
    match submenu_index(&items, title) {
        Some(index) => {
            menu.remove_at(index)?;
            menu.insert(replacement, index)?;
        }
        None => menu.append(replacement)?,
    }
    Ok(())
}

fn insert_before(menu: &Menu<Wry>, title: &str, item: &Submenu<Wry>) -> tauri::Result<()> {
    let items = menu.items()?;
    match submenu_index(&items, title) {
        Some(index) => menu.insert(item, index)?,
        None => menu.append(item)?,
    }
    Ok(())
}

fn submenu_index(items: &[MenuItemKind<Wry>], title: &str) -> Option<usize> {
    items.iter().position(|item| match item {
        MenuItemKind::Submenu(submenu) => submenu.text().is_ok_and(|text| text == title),
        _ => false,
    })
}
