# Graph Report - habit-ping-journal  (2026-11-13)

## Corpus Check
- 117 files · ~52,217 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .xml 17, (none) 6, .woff2 3)

## Summary
- 1074 nodes · 1747 edges · 118 communities (38 shown, 80 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.66)
- Token cost: 54,425 input · 0 output

## Community Hubs (Navigation)
- Android Widget & Scheduler
- Ritual App Core
- Desktop Installer Config
- Radix UI Wrappers
- VS Code Extension Manifest
- Root Layout & Error Reporting
- TypeScript & Build Config
- Sidebar UI
- Buttons & Calendar UI
- Lovable Project Rules
- Electron Main Process
- Android Build Script
- Server Error Capture
- VS Code Extension
- Command Palette UI
- Android Capacitor Plugin
- shadcn Components Config
- Alert & Badge UI
- Form Controls UI
- Menubar UI
- Form Validation UI
- Desktop Build Scripts
- Carousel UI
- Android Example Tests
- Alarm & Boot Receivers
- Root Dependencies
- Dev Tooling Dependencies
- Android Main Activity
- Context Menu UI
- Dropdown Menu UI
- Chart UI
- Alert Dialog UI
- npm Scripts
- Navigation Menu UI
- Select UI
- Breadcrumb UI
- Sheet UI
- Table UI
- React Hooks
- Capacitor Dependencies
- Root package.json
- Card UI
- Toast UI
- Package class-variance-authority
- Package clsx
- Package date-fns
- Package embla-carousel-react
- Package @eslint/js
- Package eslint-plugin-react-hooks
- Package eslint-plugin-react-refresh
- Package globals
- Package @hookform/resolvers
- Package input-otp
- Package jsdom
- Package @lovable.dev/vite-tanstack-config
- Package lucide-react
- Package @radix-ui/react-accordion
- Package @radix-ui/react-alert-dialog
- Package @radix-ui/react-aspect-ratio
- Package @radix-ui/react-checkbox
- Package @radix-ui/react-collapsible
- Package @radix-ui/react-context-menu
- Package @radix-ui/react-dialog
- Package @radix-ui/react-dropdown-menu
- Package @radix-ui/react-hover-card
- Package @radix-ui/react-label
- Package @radix-ui/react-menubar
- Package @radix-ui/react-popover
- Package @radix-ui/react-progress
- Package @radix-ui/react-scroll-area
- Package @radix-ui/react-select
- Package @radix-ui/react-separator
- Package @radix-ui/react-slider
- Package @radix-ui/react-slot
- Package @radix-ui/react-switch
- Package @radix-ui/react-tabs
- Package @radix-ui/react-toggle
- Package @radix-ui/react-toggle-group
- Package @radix-ui/react-tooltip
- Package react-day-picker
- Package react-dom
- Package react-hook-form
- Package react-resizable-panels
- Package sonner
- Package tailwind-merge
- Package tailwindcss
- Package @tanstack/react-query
- Package @tanstack/react-router
- Package @tanstack/react-start
- Package @tanstack/router-plugin
- Package tw-animate-css
- Package vaul
- Package vite-tsconfig-paths
- Package zod
- Package prettier
- Package @testing-library/jest-dom
- Package @testing-library/react
- Package @types/node
- Package @types/react
- Package @types/react-dom
- Package typescript-eslint
- Package @vitejs/plugin-react
- Package vitest

## God Nodes (most connected - your core abstractions)
1. `cn()` - 69 edges
2. `RitualStore` - 33 edges
3. `compilerOptions` - 22 edges
4. `Index()` - 18 edges
5. `CheckinScheduler` - 16 edges
6. `useCheckins()` - 14 edges
7. `dateKey()` - 13 edges
8. `RitualWidget` - 12 edges
9. `syncAndroid()` - 12 edges
10. `build` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Windows Check-in Notifications` --semantically_similar_to--> `Android Check-in Notifications (with snooze)`  [INFERRED] [semantically similar]
  desktop/README.md → mobile/README.md
- `Ritual for Android` --references--> `takePending()`  [INFERRED]
  mobile/README.md → src/lib/android.ts
- `Separate Saved Data per Run Mode` --semantically_similar_to--> `No Cross-device Sync`  [INFERRED] [semantically similar]
  desktop/README.md → mobile/README.md
- `takePending()` --shares_data_with--> `ActionReceiver`  [INFERRED]
  src/lib/android.ts → mobile/android/app/src/main/java/com/ritual/habits/ActionReceiver.java
- `syncAndroid()` --shares_data_with--> `RitualStore`  [INFERRED]
  src/lib/android.ts → mobile/android/app/src/main/java/com/ritual/habits/RitualStore.java

## Import Cycles
- 2-file cycle: `src/routeTree.gen.ts -> src/router.tsx -> src/routeTree.gen.ts`
- 2-file cycle: `src/lib/android.ts -> src/lib/habits.ts -> src/lib/android.ts`

## Hyperedges (group relationships)
- **Web-to-Android Ritual Sync Flow** — src_lib_android_syncandroid, src_lib_android_takepending, mobile_android_app_src_main_java_com_ritual_habits_ritualstore_ritualstore, mobile_android_app_src_main_java_com_ritual_habits_actionreceiver_actionreceiver, mobile_android_app_src_main_java_com_ritual_habits_ritualwidget_ritualwidget [INFERRED 0.85]
- **Android Check-in Notification Pipeline** — mobile_android_app_src_main_java_com_ritual_habits_checkinscheduler_checkinscheduler, mobile_android_app_src_main_java_com_ritual_habits_alarmreceiver_alarmreceiver, mobile_android_app_src_main_java_com_ritual_habits_actionreceiver_actionreceiver, mobile_readme_checkin_notifications [EXTRACTED 1.00]
- **Ritual Platform Targets (web, desktop, Android)** — readme_habit_ping_journal, desktop_readme_ritual_desktop_app, mobile_readme_ritual_android [INFERRED 0.85]

## Communities (118 total, 80 thin omitted)

### Community 0 - "Android Widget & Scheduler"
Cohesion: 0.05
Nodes (8): ActionReceiver, CheckinScheduler, DayResult, RitualStore, RitualWidget, Row, Android Check-in Notifications (with snooze), Home-screen Widget

### Community 1 - "Ritual App Core"
Cohesion: 0.06
Nodes (72): Ritual for Android, Clock(), DailyQuote(), LogDialog(), drag, noDrag, TitleBar(), DAYS (+64 more)

### Community 2 - "Desktop Installer Config"
Cohesion: 0.05
Nodes (38): author, build, afterPack, appId, directories, extraResources, files, nsis (+30 more)

### Community 3 - "Radix UI Wrappers"
Cohesion: 0.06
Nodes (14): Avatar, AvatarFallback, AvatarImage, HoverCardContent, PopoverContent, Progress, ScrollArea, ScrollBar (+6 more)

### Community 4 - "VS Code Extension Manifest"
Cohesion: 0.05
Nodes (38): Other, workspaceContains:.lovable, activationEvents, categories, properties, title, contributes, commands (+30 more)

### Community 5 - "Root Layout & Error Reporting"
Cohesion: 0.09
Nodes (23): describeThrown(), LovableErrorOptions, LovableEvents, reportLovableError(), Window, getRouter(), Route, Route (+15 more)

### Community 6 - "TypeScript & Build Config"
Cohesion: 0.06
Nodes (33): DOM, DOM.Iterable, ES2022, eslint.config.js, src/**/*.ts, src/**/*.tsx, vite/client, vite.config.ts (+25 more)

### Community 7 - "Sidebar UI"
Cohesion: 0.06
Nodes (29): Input, Separator, Sidebar, SidebarContent, SidebarContext, SidebarContextProps, SidebarFooter, SidebarGroup (+21 more)

### Community 8 - "Buttons & Calendar UI"
Cohesion: 0.10
Nodes (23): Button, ButtonProps, buttonVariants, Calendar(), CalendarDayButton(), DrawerContent, DrawerDescription, DrawerFooter() (+15 more)

### Community 9 - "Lovable Project Rules"
Cohesion: 0.08
Nodes (23): Lovable AI Gateway, Lovable Connectors, Database Migrations (supabase/migrations, drizzle), Auto-generated Files, Lovable, LOVABLE_API_KEY, Lovable MCP, Lovable Secrets (+15 more)

### Community 10 - "Electron Main Process"
Cohesion: 0.11
Nodes (15): { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen, Notification }, cp, createTray(), ensureServer(), hoverTimer, http, isUp(), live() (+7 more)

### Community 11 - "Android Build Script"
Cohesion: 0.10
Nodes (17): android, apk, cp, fs, gradlew, os, out, path (+9 more)

### Community 12 - "Server Error Capture"
Cohesion: 0.15
Nodes (13): consumeLastCapturedError(), describeError(), describeStatus(), originalConsoleError, safeStringify(), renderErrorPage(), fetch(), getServerEntry() (+5 more)

### Community 13 - "VS Code Extension"
Cohesion: 0.20
Nodes (19): activate(), cfg(), cp, deactivate(), ensureServer(), fs, html(), http (+11 more)

### Community 14 - "Command Palette UI"
Cohesion: 0.11
Nodes (14): Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut() (+6 more)

### Community 16 - "shadcn Components Config"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 17 - "Alert & Badge UI"
Cohesion: 0.12
Nodes (12): Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps, badgeVariants, ToggleGroup (+4 more)

### Community 18 - "Form Controls UI"
Cohesion: 0.11
Nodes (10): AccordionContent, AccordionItem, AccordionTrigger, Checkbox, InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot (+2 more)

### Community 19 - "Menubar UI"
Cohesion: 0.11
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 20 - "Form Validation UI"
Cohesion: 0.14
Nodes (11): FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext, FormItemContextValue, FormLabel (+3 more)

### Community 21 - "Desktop Build Scripts"
Cohesion: 0.16
Nodes (8): cp, default(), findRcedit(), fs, path, cp, path, root

### Community 22 - "Carousel UI"
Cohesion: 0.14
Nodes (12): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+4 more)

### Community 25 - "Root Dependencies"
Cohesion: 0.15
Nodes (13): cmdk, dependencies, cmdk, @radix-ui/react-avatar, @radix-ui/react-navigation-menu, @radix-ui/react-radio-group, recharts, @tailwindcss/vite (+5 more)

### Community 26 - "Dev Tooling Dependencies"
Cohesion: 0.15
Nodes (13): eslint, eslint-config-prettier, eslint-plugin-prettier, nitro, devDependencies, eslint, eslint-config-prettier, eslint-plugin-prettier (+5 more)

### Community 28 - "Context Menu UI"
Cohesion: 0.18
Nodes (9): ContextMenuCheckboxItem, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuRadioItem, ContextMenuSeparator, ContextMenuShortcut(), ContextMenuSubContent (+1 more)

### Community 29 - "Dropdown Menu UI"
Cohesion: 0.18
Nodes (9): DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut(), DropdownMenuSubContent (+1 more)

### Community 30 - "Chart UI"
Cohesion: 0.18
Nodes (7): ChartConfig, ChartContainer, ChartContext, ChartContextProps, ChartLegendContent, ChartTooltipContent, THEMES

### Community 31 - "Alert Dialog UI"
Cohesion: 0.20
Nodes (8): AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay, AlertDialogTitle

### Community 32 - "npm Scripts"
Cohesion: 0.22
Nodes (9): scripts, build, build:dev, dev, format, lint, preview, test (+1 more)

### Community 33 - "Navigation Menu UI"
Cohesion: 0.22
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 34 - "Select UI"
Cohesion: 0.22
Nodes (7): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger

### Community 35 - "Breadcrumb UI"
Cohesion: 0.22
Nodes (7): Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator()

### Community 36 - "Sheet UI"
Cohesion: 0.22
Nodes (8): SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay, SheetTitle, sheetVariants

### Community 37 - "Table UI"
Cohesion: 0.22
Nodes (8): Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow

### Community 38 - "React Hooks"
Cohesion: 0.25
Nodes (7): react, react, useCarousel(), useChart(), useFormField(), useSidebar(), useIsMobile()

### Community 39 - "Capacitor Dependencies"
Cohesion: 0.29
Nodes (7): @capacitor/android, @capacitor/cli, @capacitor/core, devDependencies, @capacitor/android, @capacitor/cli, @capacitor/core

### Community 41 - "Root package.json"
Cohesion: 0.29
Nodes (6): name, overrides, rolldown, private, sideEffects, type

### Community 42 - "Card UI"
Cohesion: 0.29
Nodes (6): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle

## Knowledge Gaps
- **101 isolated node(s):** `electron`, `electron-builder`, `main.cjs`, `preload.cjs`, `@capacitor/android` (+96 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 565 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **80 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Root Dependencies` to `React Hooks`, `Root package.json`, `Package class-variance-authority`, `Package clsx`, `Package date-fns`, `Package embla-carousel-react`, `Package @hookform/resolvers`, `Package input-otp`, `Package lucide-react`, `Package @radix-ui/react-accordion`, `Package @radix-ui/react-alert-dialog`, `Package @radix-ui/react-aspect-ratio`, `Package @radix-ui/react-checkbox`, `Package @radix-ui/react-collapsible`, `Package @radix-ui/react-context-menu`, `Package @radix-ui/react-dialog`, `Package @radix-ui/react-dropdown-menu`, `Package @radix-ui/react-hover-card`, `Package @radix-ui/react-label`, `Package @radix-ui/react-menubar`, `Package @radix-ui/react-popover`, `Package @radix-ui/react-progress`, `Package @radix-ui/react-scroll-area`, `Package @radix-ui/react-select`, `Package @radix-ui/react-separator`, `Package @radix-ui/react-slider`, `Package @radix-ui/react-slot`, `Package @radix-ui/react-switch`, `Package @radix-ui/react-tabs`, `Package @radix-ui/react-toggle`, `Package @radix-ui/react-toggle-group`, `Package @radix-ui/react-tooltip`, `Package react-day-picker`, `Package react-dom`, `Package react-hook-form`, `Package react-resizable-panels`, `Package sonner`, `Package tailwind-merge`, `Package tailwindcss`, `Package @tanstack/react-query`, `Package @tanstack/react-router`, `Package @tanstack/react-start`, `Package @tanstack/router-plugin`, `Package tw-animate-css`, `Package vaul`, `Package vite-tsconfig-paths`, `Package zod`?**
  _High betweenness centrality (0.197) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `RitualStore` (e.g. with `CheckinScheduler` and `RitualWidget`) actually correct?**
  _`RitualStore` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `electron`, `electron-builder`, `main.cjs` to the rest of the system?**
  _101 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Android Widget & Scheduler` be split into smaller, more focused modules?**
  _Cohesion score 0.05078469405748545 - nodes in this community are weakly interconnected._
- **Why does `react` connect `React Hooks` to `Buttons & Calendar UI`, `Root Dependencies`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **Should `Ritual App Core` be split into smaller, more focused modules?**
  _Cohesion score 0.06164527666736798 - nodes in this community are weakly interconnected._
- **Why does `syncAndroid()` connect `Ritual App Core` to `Android Widget & Scheduler`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._