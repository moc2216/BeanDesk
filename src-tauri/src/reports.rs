/// Report pages, in the same order as `web/src/app-pages.ts`.
///
/// Shared by the menu and the menu-event handler so `⌘1`–`⌘8` cannot drift
/// away from the navigation order. Windows has no native menu bar, but the
/// handler still needs the same list for its shortcuts.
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
