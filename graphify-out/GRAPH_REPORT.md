# Graph Report - Ritual  (2026-12-10)

## Corpus Check
- 124 files · ~39,167 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .xml 17, (none) 6, .woff2 3)

## Summary
- 1030 nodes · 2126 edges · 71 communities (32 shown, 39 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.84)
- Token cost: 54,425 input · 0 output

## Graph Freshness
- Built from commit: `0c995237`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Ritual App Core
- Desktop Installer Config
- Radix UI Wrappers
- VS Code Extension Manifest
- Root Layout & Error Reporting
- TypeScript & Build Config
- Sidebar UI
- pagination.tsx
- Lovable Project Rules
- Electron Main Process
- Android Build Script
- menubar.tsx
- VS Code Extension
- Command Palette UI
- Android Capacitor Plugin
- shadcn Components Config
- Alert & Badge UI
- @radix-ui/react-accordion
- cn
- Form Validation UI
- Desktop Build Scripts
- Carousel UI
- Android Example Tests
- android.content.Intent
- dependencies
- devDependencies
- Android Main Activity
- @radix-ui/react-checkbox
- android.content.Context
- Chart UI
- org.json.JSONObject
- npm Scripts
- Navigation Menu UI
- Select UI
- @radix-ui/react-popover
- CheckinScheduler
- drawer.tsx
- .render
- mobile/package.json
- eslint.config.js
- package.json
- CLAUDE.md
- Vitest Config
- Toast UI
- @radix-ui/react-navigation-menu
- @radix-ui/react-slider
- date-fns@^4.1.0
- @radix-ui/react-radio-group
- @radix-ui/react-tabs
- react-resizable-panels
- tailwind-merge
- tailwindcss@^4.2.1
- @hookform/resolvers@^5.2.2
- input-otp
- @tailwindcss/vite@^4.2.1
- @radix-ui/react-menubar
- react-dom@^19.2.0
- @tanstack/router-plugin@1.168.42
- tw-animate-css@^1.3.4
- Aspect Ratio UI
- Collapsible UI

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 58 edges
3. `RitualStore` - 33 edges
4. `compilerOptions` - 22 edges
5. `lucide-react` - 20 edges
6. `useCheckins()` - 18 edges
7. `CheckinScheduler` - 16 edges
8. `Index()` - 14 edges
9. `Habit` - 14 edges
10. `syncAndroid()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Windows Check-in Notifications` --semantically_similar_to--> `Android Check-in Notifications (with snooze)`  [INFERRED] [semantically similar]
  desktop/README.md → mobile/README.md
- `Ritual for Android` --references--> `takePending()`  [INFERRED]
  mobile/README.md → src/lib/android.ts
- `Separate Saved Data per Run Mode` --semantically_similar_to--> `No Cross-device Sync`  [INFERRED] [semantically similar]
  desktop/README.md → mobile/README.md
- `Ritual for Android` --references--> `syncAndroid()`  [EXTRACTED]
  mobile/README.md → src/lib/android.ts
- `syncAndroid()` --shares_data_with--> `RitualStore`  [INFERRED]
  src/lib/android.ts → mobile/android/app/src/main/java/com/ritual/habits/RitualStore.java

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Android Check-in Notification Pipeline** — mobile_android_app_src_main_java_com_ritual_habits_checkinscheduler_checkinscheduler, mobile_android_app_src_main_java_com_ritual_habits_alarmreceiver_alarmreceiver, mobile_android_app_src_main_java_com_ritual_habits_actionreceiver_actionreceiver, mobile_readme_checkin_notifications [EXTRACTED 1.00]
- **Web-to-Android Ritual Sync Flow** — src_lib_android_syncandroid, src_lib_android_takepending, mobile_android_app_src_main_java_com_ritual_habits_ritualstore_ritualstore, mobile_android_app_src_main_java_com_ritual_habits_actionreceiver_actionreceiver, mobile_android_app_src_main_java_com_ritual_habits_ritualwidget_ritualwidget [INFERRED 0.85]
- **Ritual Platform Targets (web, desktop, Android)** — readme_habit_ping_journal, desktop_readme_ritual_desktop_app, mobile_readme_ritual_android [INFERRED 0.85]

## Communities (71 total, 39 thin omitted)

### Community 1 - "Ritual App Core"
Cohesion: 0.05
Nodes (96): Ritual for Android, @tanstack/react-router, vitest, Clock(), DailyQuote(), DataSection(), plural(), DAY_NAMES (+88 more)

### Community 2 - "Desktop Installer Config"
Cohesion: 0.05
Nodes (37): author, build, afterPack, appId, directories, extraResources, files, nsis (+29 more)

### Community 3 - "Radix UI Wrappers"
Cohesion: 0.07
Nodes (25): lucide-react, react, AccordionContent, AccordionItem, AccordionTrigger, Checkbox, HoverCardContent, InputOTP (+17 more)

### Community 4 - "VS Code Extension Manifest"
Cohesion: 0.05
Nodes (36): activationEvents, categories, properties, title, contributes, commands, configuration, description (+28 more)

### Community 5 - "Root Layout & Error Reporting"
Cohesion: 0.05
Nodes (45): @tanstack/react-start@1.168.60, @tanstack/react-start, drag, noDrag, TitleBar(), onTopHover(), windowAction(), consumeLastCapturedError() (+37 more)

### Community 6 - "TypeScript & Build Config"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, exactOptionalPropertyTypes, jsx, lib, module, moduleResolution, noEmit (+15 more)

### Community 7 - "Sidebar UI"
Cohesion: 0.06
Nodes (40): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+32 more)

### Community 8 - "pagination.tsx"
Cohesion: 0.13
Nodes (21): AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay, AlertDialogTitle (+13 more)

### Community 9 - "Lovable Project Rules"
Cohesion: 0.08
Nodes (23): Lovable AI Gateway, Lovable Connectors, Database Migrations (supabase/migrations, drizzle), Auto-generated Files, Lovable, LOVABLE_API_KEY, Lovable MCP, Lovable Secrets (+15 more)

### Community 10 - "Electron Main Process"
Cohesion: 0.14
Nodes (14): { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen, Notification }, cp, createTray(), ensureServer(), hoverTimer, http, isUp(), live() (+6 more)

### Community 11 - "Android Build Script"
Cohesion: 0.15
Nodes (10): android, apk, cp, fs, gradlew, os, out, path (+2 more)

### Community 12 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 13 - "VS Code Extension"
Cohesion: 0.20
Nodes (19): activate(), cfg(), cp, deactivate(), ensureServer(), fs, html(), http (+11 more)

### Community 14 - "Command Palette UI"
Cohesion: 0.14
Nodes (15): Command, CommandDialog(), CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator (+7 more)

### Community 16 - "shadcn Components Config"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 17 - "Alert & Badge UI"
Cohesion: 0.15
Nodes (14): class-variance-authority@^0.7.1, class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps (+6 more)

### Community 19 - "cn"
Cohesion: 0.08
Nodes (43): Avatar, AvatarFallback, AvatarImage, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList (+35 more)

### Community 20 - "Form Validation UI"
Cohesion: 0.18
Nodes (14): @radix-ui/react-label@^2.1.8, @radix-ui/react-label, FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext (+6 more)

### Community 21 - "Desktop Build Scripts"
Cohesion: 0.16
Nodes (8): cp, default(), findRcedit(), fs, path, cp, path, root

### Community 22 - "Carousel UI"
Cohesion: 0.19
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 24 - "android.content.Intent"
Cohesion: 0.18
Nodes (5): ActionReceiver, AlarmReceiver, BootReceiver, Android Check-in Notifications (with snooze), Home-screen Widget

### Community 25 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, cmdk@^1.1.1, embla-carousel-react@^8.6.0, lucide-react@^0.575.0, @radix-ui/react-avatar@^1.1.11, @radix-ui/react-context-menu@^2.2.16, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-dropdown-menu@^2.1.16 (+28 more)

### Community 26 - "devDependencies"
Cohesion: 0.07
Nodes (28): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, jsdom@^20.0.3, @lovable.dev/vite-tanstack-config@2.26.5, nitro@3.0.260603-beta, prettier@^3.7.3, @testing-library/jest-dom@^6.6.0 (+20 more)

### Community 30 - "Chart UI"
Cohesion: 0.27
Nodes (10): ChartConfig, ChartContainer, ChartContext, ChartContextProps, ChartLegendContent, ChartStyle(), ChartTooltipContent, getPayloadConfigFromPayload() (+2 more)

### Community 32 - "npm Scripts"
Cohesion: 0.22
Nodes (9): scripts, build, build:dev, dev, format, lint, preview, test (+1 more)

### Community 33 - "Navigation Menu UI"
Cohesion: 0.32
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 34 - "Select UI"
Cohesion: 0.32
Nodes (7): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger

### Community 37 - "drawer.tsx"
Cohesion: 0.29
Nodes (6): DrawerContent, DrawerDescription, DrawerFooter(), DrawerHeader(), DrawerOverlay, DrawerTitle

### Community 39 - "mobile/package.json"
Cohesion: 0.18
Nodes (13): description, devDependencies, @capacitor/android@^6.2.1, @capacitor/cli@^6.2.1, @capacitor/core@^6.2.1, name, private, scripts (+5 more)

### Community 40 - "eslint.config.js"
Cohesion: 0.15
Nodes (12): @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0, typescript-eslint@^8.56.1, @eslint/js, eslint-plugin-prettier (+4 more)

### Community 41 - "package.json"
Cohesion: 0.08
Nodes (24): clsx@^2.1.1, @radix-ui/react-alert-dialog@^1.1.15, @radix-ui/react-hover-card@^1.1.15, @radix-ui/react-progress@^1.1.8, @radix-ui/react-scroll-area@^1.2.10, @radix-ui/react-slot@^1.2.4, @radix-ui/react-toggle@^1.1.10, react-hook-form@^7.71.2 (+16 more)

### Community 45 - "Toast UI"
Cohesion: 0.40
Nodes (3): sonner@^2.0.7, sonner, ToasterProps

## Knowledge Gaps
- **9 isolated node(s):** `Database Migrations (supabase/migrations, drizzle)`, `Lovable MCP`, `Lovable Secrets`, `Windows Installer (npm run dist)`, `Project Shortcut (install.ps1, dev server :8080)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 283 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Radix UI Wrappers` to `Ritual App Core`, `Navigation Menu UI`, `Select UI`, `Root Layout & Error Reporting`, `drawer.tsx`, `Sidebar UI`, `pagination.tsx`, `package.json`, `menubar.tsx`, `Command Palette UI`, `Alert & Badge UI`, `cn`, `Form Validation UI`, `Carousel UI`, `dependencies`, `Chart UI`?**
  _High betweenness centrality (0.276) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `RitualStore` (e.g. with `CheckinScheduler` and `RitualWidget`) actually correct?**
  _`RitualStore` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Database Migrations (supabase/migrations, drizzle)`, `Lovable MCP`, `Lovable Secrets` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `RitualWidget.java` be split into smaller, more focused modules?**
  _Cohesion score 0.07526881720430108 - nodes in this community are weakly interconnected._
- **Why does `syncAndroid()` connect `Ritual App Core` to `android.content.Context`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Should `Ritual App Core` be split into smaller, more focused modules?**
  _Cohesion score 0.051446088231374115 - nodes in this community are weakly interconnected._
- **Why does `RitualStore` connect `android.content.Context` to `RitualWidget.java`, `Ritual App Core`, `CheckinScheduler`, `.render`, `org.json.JSONObject`?**
  _High betweenness centrality (0.169) - this node is a cross-community bridge._