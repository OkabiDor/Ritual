# Graph Report - Ritual  (2026-12-10)

## Corpus Check
- 134 files · ~48,116 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .xml 17, (none) 6, .woff2 3)

## Summary
- 1135 nodes · 2427 edges · 81 communities (44 shown, 37 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.84)
- Token cost: 54,425 input · 0 output

## Graph Freshness
- Built from commit: `5722f1db`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.tsx
- Desktop Installer Config
- Radix UI Wrappers
- VS Code Extension Manifest
- routeTree.gen.ts
- TypeScript & Build Config
- Sidebar UI
- pagination.tsx
- Lovable Project Rules
- main.cjs
- Android Build Script
- MainActivity
- VS Code Extension
- Command Palette UI
- Android Capacitor Plugin
- shadcn Components Config
- vitest
- desktop.ts
- cn
- Form Validation UI
- Desktop Build Scripts
- Carousel UI
- Android Example Tests
- CheckinScheduler
- package.json
- devDependencies
- sync.ts
- class-variance-authority
- android.content.Context
- Chart UI
- npm Scripts
- Navigation Menu UI
- server.ts
- backup.ts
- __root.tsx
- drawer.tsx
- .render
- mobile/package.json
- handleSync
- dependencies
- CLAUDE.md
- Vitest Config
- select.tsx
- @tanstack/react-router
- error-capture.ts
- date-fns@^4.1.0
- use-checkins.ts
- habits.ts
- lovable-error-reporting.ts
- sync-guard.test.ts
- createSyncGuard
- @hookform/resolvers@^5.2.2
- android.ts
- @tailwindcss/vite@^4.2.1
- lucide-react
- input-otp
- @radix-ui/react-context-menu
- @radix-ui/react-dialog
- @radix-ui/react-navigation-menu
- vite-tsconfig-paths@^6.0.2
- @radix-ui/react-radio-group
- @radix-ui/react-scroll-area
- @radix-ui/react-slider
- vaul
- @radix-ui/react-tabs
- react-dom@^19.2.0
- react-resizable-panels
- sonner
- Aspect Ratio UI
- Collapsible UI

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 59 edges
3. `RitualStore` - 39 edges
4. `useCheckins()` - 29 edges
5. `compilerOptions` - 22 edges
6. `lucide-react` - 20 edges
7. `Habit` - 20 edges
8. `isAndroid()` - 17 edges
9. `CheckinScheduler` - 16 edges
10. `vitest` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Ritual for Android` --references--> `takePending()`  [INFERRED]
  mobile/README.md → src/lib/android.ts
- `Windows Check-in Notifications` --semantically_similar_to--> `Android Check-in Notifications (with snooze)`  [INFERRED] [semantically similar]
  desktop/README.md → mobile/README.md
- `Ritual for Android` --references--> `syncAndroid()`  [EXTRACTED]
  mobile/README.md → src/lib/android.ts
- `Separate Saved Data per Run Mode` --semantically_similar_to--> `No Cross-device Sync`  [INFERRED] [semantically similar]
  desktop/README.md → mobile/README.md
- `takePending()` --shares_data_with--> `ActionReceiver`  [INFERRED]
  src/lib/android.ts → mobile/android/app/src/main/java/com/ritual/habits/ActionReceiver.java

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Android Check-in Notification Pipeline** — mobile_android_app_src_main_java_com_ritual_habits_checkinscheduler_checkinscheduler, mobile_android_app_src_main_java_com_ritual_habits_alarmreceiver_alarmreceiver, mobile_android_app_src_main_java_com_ritual_habits_actionreceiver_actionreceiver, mobile_readme_checkin_notifications [EXTRACTED 1.00]
- **Web-to-Android Ritual Sync Flow** — src_lib_android_syncandroid, src_lib_android_takepending, mobile_android_app_src_main_java_com_ritual_habits_ritualstore_ritualstore, mobile_android_app_src_main_java_com_ritual_habits_actionreceiver_actionreceiver, mobile_android_app_src_main_java_com_ritual_habits_ritualwidget_ritualwidget [INFERRED 0.85]
- **Ritual Platform Targets (web, desktop, Android)** — readme_habit_ping_journal, desktop_readme_ritual_desktop_app, mobile_readme_ritual_android [INFERRED 0.85]

## Communities (81 total, 37 thin omitted)

### Community 1 - "index.tsx"
Cohesion: 0.21
Nodes (22): Clock(), HabitForm(), LogDialog(), PromptModal(), DayCell(), DAYS, useNow(), WeekBar() (+14 more)

### Community 2 - "Desktop Installer Config"
Cohesion: 0.05
Nodes (37): author, build, afterPack, appId, directories, extraResources, files, nsis (+29 more)

### Community 3 - "Radix UI Wrappers"
Cohesion: 0.08
Nodes (20): react, AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage, HoverCardContent (+12 more)

### Community 4 - "VS Code Extension Manifest"
Cohesion: 0.05
Nodes (36): activationEvents, categories, properties, title, contributes, commands, configuration, description (+28 more)

### Community 5 - "routeTree.gen.ts"
Cohesion: 0.15
Nodes (17): getRouter(), Route, Route, Route, FileRoutesByFullPath, FileRoutesById, FileRoutesByPath, FileRoutesByTo (+9 more)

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

### Community 10 - "main.cjs"
Cohesion: 0.08
Nodes (22): { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen, Notification }, cp, crypto, defaultAddress(), dgram, ensureServer(), fs, guard (+14 more)

### Community 11 - "Android Build Script"
Cohesion: 0.15
Nodes (10): android, apk, cp, fs, gradlew, os, out, path (+2 more)

### Community 13 - "VS Code Extension"
Cohesion: 0.19
Nodes (19): activate(), cfg(), cp, deactivate(), ensureServer(), fs, html(), http (+11 more)

### Community 14 - "Command Palette UI"
Cohesion: 0.14
Nodes (15): Command, CommandDialog(), CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator (+7 more)

### Community 16 - "shadcn Components Config"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 17 - "vitest"
Cohesion: 0.12
Nodes (6): @testing-library/react, vitest, pages, calls, ok, offers

### Community 18 - "desktop.ts"
Cohesion: 0.20
Nodes (14): DailyQuote(), bridge(), isDesktop(), notified, notifyCheckin(), RitualDesktop, showApp(), Quote (+6 more)

### Community 19 - "cn"
Cohesion: 0.07
Nodes (44): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, ContextMenuCheckboxItem, ContextMenuContent (+36 more)

### Community 20 - "Form Validation UI"
Cohesion: 0.18
Nodes (14): @radix-ui/react-label@^2.1.8, @radix-ui/react-label, FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext (+6 more)

### Community 21 - "Desktop Build Scripts"
Cohesion: 0.16
Nodes (8): cp, default(), findRcedit(), fs, path, cp, path, root

### Community 22 - "Carousel UI"
Cohesion: 0.19
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 24 - "CheckinScheduler"
Cohesion: 0.12
Nodes (7): ActionReceiver, AlarmReceiver, BootReceiver, CheckinScheduler, Android Check-in Notifications (with snooze), Ritual for Android, Home-screen Widget

### Community 25 - "package.json"
Cohesion: 0.07
Nodes (26): clsx@^2.1.1, @radix-ui/react-avatar@^1.1.11, @radix-ui/react-menubar@^1.1.16, @radix-ui/react-separator@^1.1.8, @radix-ui/react-slot@^1.2.4, @radix-ui/react-switch@^1.2.6, react-day-picker@^9.14.0, tailwind-merge@^3.5.0 (+18 more)

### Community 26 - "devDependencies"
Cohesion: 0.05
Nodes (39): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+31 more)

### Community 27 - "sync.ts"
Cohesion: 0.14
Nodes (23): ago(), DesktopSync(), PhoneSyncPanel(), SyncSection(), changedAt(), Deleted, cleanSyncData(), DATA_CHANGED (+15 more)

### Community 28 - "class-variance-authority"
Cohesion: 0.15
Nodes (14): class-variance-authority@^0.7.1, class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps (+6 more)

### Community 30 - "Chart UI"
Cohesion: 0.27
Nodes (10): ChartConfig, ChartContainer, ChartContext, ChartContextProps, ChartLegendContent, ChartStyle(), ChartTooltipContent, getPayloadConfigFromPayload() (+2 more)

### Community 32 - "npm Scripts"
Cohesion: 0.22
Nodes (9): scripts, build, build:dev, dev, format, lint, preview, test (+1 more)

### Community 33 - "Navigation Menu UI"
Cohesion: 0.32
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 34 - "server.ts"
Cohesion: 0.23
Nodes (11): @tanstack/react-start@1.168.60, @tanstack/react-start, consumeLastCapturedError(), renderErrorPage(), fetch(), getServerEntry(), isH3SwallowedErrorBody(), normalizeCatastrophicSsrResponse() (+3 more)

### Community 35 - "backup.ts"
Cohesion: 0.20
Nodes (18): DataSection(), plural(), Backup, BACKUP_VERSION, field(), localTime(), makeBackup(), mergeBackup() (+10 more)

### Community 36 - "__root.tsx"
Cohesion: 0.21
Nodes (8): drag, noDrag, TitleBar(), Toaster(), ToasterProps, onTopHover(), windowAction(), RootComponent()

### Community 37 - "drawer.tsx"
Cohesion: 0.29
Nodes (6): DrawerContent, DrawerDescription, DrawerFooter(), DrawerHeader(), DrawerOverlay, DrawerTitle

### Community 38 - ".render"
Cohesion: 0.29
Nodes (3): DayResult, RitualWidget, Row

### Community 39 - "mobile/package.json"
Cohesion: 0.18
Nodes (13): description, devDependencies, @capacitor/android@^6.2.1, @capacitor/cli@^6.2.1, @capacitor/core@^6.2.1, name, private, scripts (+5 more)

### Community 40 - "handleSync"
Cohesion: 0.22
Nodes (10): createTray(), handleSync(), hoverTimer, live(), reply(), sameCode(), sendSyncState(), show() (+2 more)

### Community 41 - "dependencies"
Cohesion: 0.05
Nodes (37): dependencies, cmdk@^1.1.1, embla-carousel-react@^8.6.0, lucide-react@^0.575.0, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-alert-dialog@^1.1.15, @radix-ui/react-checkbox@^1.3.3, @radix-ui/react-dropdown-menu@^2.1.16 (+29 more)

### Community 45 - "select.tsx"
Cohesion: 0.32
Nodes (7): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger

### Community 46 - "@tanstack/react-router"
Cohesion: 0.38
Nodes (5): @tanstack/react-query@^5.101.1, @tanstack/react-router@1.170.41, @tanstack/react-query, @tanstack/react-router, routeTree

### Community 47 - "error-capture.ts"
Cohesion: 0.38
Nodes (4): describeError(), describeStatus(), originalConsoleError, safeStringify()

### Community 49 - "use-checkins.ts"
Cohesion: 0.18
Nodes (22): syncAndroid(), load(), loadDeleted(), markDeleted(), meetsGoal(), saveDeleted(), saveEntries(), saveHabits() (+14 more)

### Community 50 - "habits.ts"
Cohesion: 0.14
Nodes (20): DAY_NAMES, HOURS, MINUTES, nextTime(), pad(), TimePicker(), Wheel(), AnswerType (+12 more)

### Community 51 - "lovable-error-reporting.ts"
Cohesion: 0.33
Nodes (6): describeThrown(), LovableErrorOptions, LovableEvents, reportLovableError(), Window, ErrorComponent()

### Community 55 - "android.ts"
Cohesion: 0.28
Nodes (12): androidHttpPost(), dayKey(), isAndroid(), mergeEntries(), plugin(), requestAndroidNotifications(), RitualAndroid, saveFileAndroid() (+4 more)

### Community 57 - "lucide-react"
Cohesion: 0.11
Nodes (15): lucide-react, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator() (+7 more)

## Knowledge Gaps
- **9 isolated node(s):** `Database Migrations (supabase/migrations, drizzle)`, `Lovable MCP`, `Lovable Secrets`, `Windows Installer (npm run dist)`, `Project Shortcut (install.ps1, dev server :8080)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 320 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Radix UI Wrappers` to `index.tsx`, `Sidebar UI`, `pagination.tsx`, `Command Palette UI`, `desktop.ts`, `cn`, `Form Validation UI`, `Carousel UI`, `package.json`, `sync.ts`, `class-variance-authority`, `Chart UI`, `Navigation Menu UI`, `backup.ts`, `__root.tsx`, `drawer.tsx`, `dependencies`, `select.tsx`, `use-checkins.ts`, `habits.ts`, `android.ts`, `lucide-react`?**
  _High betweenness centrality (0.290) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `RitualStore` (e.g. with `CheckinScheduler` and `RitualWidget`) actually correct?**
  _`RitualStore` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Database Migrations (supabase/migrations, drizzle)`, `Lovable MCP`, `Lovable Secrets` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `RitualWidget.java` be split into smaller, more focused modules?**
  _Cohesion score 0.07526881720430108 - nodes in this community are weakly interconnected._
- **Why does `syncAndroid()` connect `use-checkins.ts` to `desktop.ts`, `habits.ts`, `android.ts`, `CheckinScheduler`, `android.content.Context`?**
  _High betweenness centrality (0.206) - this node is a cross-community bridge._
- **Should `Desktop Installer Config` be split into smaller, more focused modules?**
  _Cohesion score 0.05398110661268556 - nodes in this community are weakly interconnected._
- **Why does `RitualStore` connect `android.content.Context` to `RitualWidget.java`, `.render`, `use-checkins.ts`, `CheckinScheduler`, `org.json.JSONObject`?**
  _High betweenness centrality (0.197) - this node is a cross-community bridge._