# Graph Report - Ritual  (2026-12-10)

## Corpus Check
- 128 files · ~45,026 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .xml 17, (none) 6, .woff2 3)

## Summary
- 1109 nodes · 2360 edges · 77 communities (39 shown, 38 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.84)
- Token cost: 54,425 input · 0 output

## Graph Freshness
- Built from commit: `88c33ed2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.tsx
- Desktop Installer Config
- Radix UI Wrappers
- VS Code Extension Manifest
- Root Layout & Error Reporting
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
- Alert & Badge UI
- desktop.ts
- cn
- Form Validation UI
- Desktop Build Scripts
- Carousel UI
- Android Example Tests
- CheckinScheduler
- dependencies
- devDependencies
- sync.ts
- @radix-ui/react-checkbox
- android.content.Context
- Chart UI
- npm Scripts
- Navigation Menu UI
- Select UI
- backup.ts
- handleSync
- drawer.tsx
- .render
- mobile/package.json
- input-otp
- package.json
- CLAUDE.md
- Vitest Config
- Toast UI
- @radix-ui/react-navigation-menu
- @radix-ui/react-slider
- date-fns@^4.1.0
- habits.ts
- HabitForm.tsx
- react-resizable-panels
- @radix-ui/react-radio-group
- tailwindcss@^4.2.1
- @hookform/resolvers@^5.2.2
- android.ts
- @tailwindcss/vite@^4.2.1
- lucide-react
- @radix-ui/react-tabs
- @radix-ui/react-alert-dialog
- react-dom@^19.2.0
- @radix-ui/react-context-menu
- @tanstack/router-plugin@1.168.42
- @radix-ui/react-scroll-area
- tw-animate-css@^1.3.4
- vaul
- Aspect Ratio UI
- Collapsible UI

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 59 edges
3. `RitualStore` - 39 edges
4. `useCheckins()` - 25 edges
5. `compilerOptions` - 22 edges
6. `lucide-react` - 20 edges
7. `Habit` - 18 edges
8. `isAndroid()` - 17 edges
9. `CheckinScheduler` - 16 edges
10. `Index()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Windows Check-in Notifications` --semantically_similar_to--> `Android Check-in Notifications (with snooze)`  [INFERRED] [semantically similar]
  desktop/README.md → mobile/README.md
- `Ritual for Android` --references--> `takePending()`  [INFERRED]
  mobile/README.md → src/lib/android.ts
- `Separate Saved Data per Run Mode` --semantically_similar_to--> `No Cross-device Sync`  [INFERRED] [semantically similar]
  desktop/README.md → mobile/README.md
- `syncAndroid()` --shares_data_with--> `RitualStore`  [INFERRED]
  src/lib/android.ts → mobile/android/app/src/main/java/com/ritual/habits/RitualStore.java
- `takePending()` --shares_data_with--> `ActionReceiver`  [INFERRED]
  src/lib/android.ts → mobile/android/app/src/main/java/com/ritual/habits/ActionReceiver.java

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Android Check-in Notification Pipeline** — mobile_android_app_src_main_java_com_ritual_habits_checkinscheduler_checkinscheduler, mobile_android_app_src_main_java_com_ritual_habits_alarmreceiver_alarmreceiver, mobile_android_app_src_main_java_com_ritual_habits_actionreceiver_actionreceiver, mobile_readme_checkin_notifications [EXTRACTED 1.00]
- **Web-to-Android Ritual Sync Flow** — src_lib_android_syncandroid, src_lib_android_takepending, mobile_android_app_src_main_java_com_ritual_habits_ritualstore_ritualstore, mobile_android_app_src_main_java_com_ritual_habits_actionreceiver_actionreceiver, mobile_android_app_src_main_java_com_ritual_habits_ritualwidget_ritualwidget [INFERRED 0.85]
- **Ritual Platform Targets (web, desktop, Android)** — readme_habit_ping_journal, desktop_readme_ritual_desktop_app, mobile_readme_ritual_android [INFERRED 0.85]

## Communities (77 total, 38 thin omitted)

### Community 1 - "index.tsx"
Cohesion: 0.21
Nodes (25): @tanstack/react-router, Clock(), DailyQuote(), LogDialog(), PromptModal(), DayCell(), DAYS, useNow() (+17 more)

### Community 2 - "Desktop Installer Config"
Cohesion: 0.05
Nodes (37): author, build, afterPack, appId, directories, extraResources, files, nsis (+29 more)

### Community 3 - "Radix UI Wrappers"
Cohesion: 0.08
Nodes (20): react, AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage, HoverCardContent (+12 more)

### Community 4 - "VS Code Extension Manifest"
Cohesion: 0.05
Nodes (36): activationEvents, categories, properties, title, contributes, commands, configuration, description (+28 more)

### Community 5 - "Root Layout & Error Reporting"
Cohesion: 0.07
Nodes (33): @tanstack/react-start@1.168.60, @tanstack/react-start, consumeLastCapturedError(), describeError(), describeStatus(), originalConsoleError, safeStringify(), renderErrorPage() (+25 more)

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
Nodes (24): { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen, Notification }, cp, createTray(), crypto, defaultAddress(), dgram, ensureServer(), fs (+16 more)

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

### Community 17 - "Alert & Badge UI"
Cohesion: 0.15
Nodes (14): class-variance-authority@^0.7.1, class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps (+6 more)

### Community 18 - "desktop.ts"
Cohesion: 0.10
Nodes (26): drag, noDrag, TitleBar(), bridge(), fitWindow(), isDesktop(), notified, notifyCheckin() (+18 more)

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
Cohesion: 0.14
Nodes (5): ActionReceiver, AlarmReceiver, BootReceiver, CheckinScheduler, Android Check-in Notifications (with snooze)

### Community 25 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, cmdk@^1.1.1, lucide-react@^0.575.0, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-avatar@^1.1.11, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-menubar@^1.1.16 (+28 more)

### Community 26 - "devDependencies"
Cohesion: 0.05
Nodes (39): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+31 more)

### Community 27 - "sync.ts"
Cohesion: 0.15
Nodes (21): ago(), DesktopSync(), PhoneSyncPanel(), SyncSection(), changedAt(), Deleted, applyRemote(), DATA_CHANGED (+13 more)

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

### Community 35 - "backup.ts"
Cohesion: 0.18
Nodes (20): DataSection(), plural(), Backup, BACKUP_VERSION, field(), isNum(), isStr(), localTime() (+12 more)

### Community 36 - "handleSync"
Cohesion: 0.32
Nodes (8): handleSync(), hoverTimer, live(), newCode(), reply(), sameCode(), sendSyncState(), startSync()

### Community 37 - "drawer.tsx"
Cohesion: 0.29
Nodes (6): DrawerContent, DrawerDescription, DrawerFooter(), DrawerHeader(), DrawerOverlay, DrawerTitle

### Community 38 - ".render"
Cohesion: 0.26
Nodes (4): DayResult, RitualWidget, Row, Home-screen Widget

### Community 39 - "mobile/package.json"
Cohesion: 0.18
Nodes (13): description, devDependencies, @capacitor/android@^6.2.1, @capacitor/cli@^6.2.1, @capacitor/core@^6.2.1, name, private, scripts (+5 more)

### Community 41 - "package.json"
Cohesion: 0.08
Nodes (24): clsx@^2.1.1, embla-carousel-react@^8.6.0, @radix-ui/react-hover-card@^1.1.15, @radix-ui/react-progress@^1.1.8, @radix-ui/react-slot@^1.2.4, @radix-ui/react-switch@^1.2.6, @radix-ui/react-toggle-group@^1.1.11, react-hook-form@^7.71.2 (+16 more)

### Community 45 - "Toast UI"
Cohesion: 0.40
Nodes (3): sonner@^2.0.7, sonner, ToasterProps

### Community 49 - "habits.ts"
Cohesion: 0.20
Nodes (18): mergeBackup(), load(), loadDeleted(), markDeleted(), saveDeleted(), saveEntries(), saveHabits(), unmarkDeleted() (+10 more)

### Community 50 - "HabitForm.tsx"
Cohesion: 0.13
Nodes (20): @testing-library/react, vitest, DAY_NAMES, DAYS, HabitForm(), HOURS, MINUTES, nextTime() (+12 more)

### Community 55 - "android.ts"
Cohesion: 0.26
Nodes (14): Ritual for Android, androidHttpPost(), dayKey(), isAndroid(), mergeEntries(), plugin(), requestAndroidNotifications(), RitualAndroid (+6 more)

### Community 57 - "lucide-react"
Cohesion: 0.11
Nodes (15): lucide-react, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator() (+7 more)

## Knowledge Gaps
- **9 isolated node(s):** `Database Migrations (supabase/migrations, drizzle)`, `Lovable MCP`, `Lovable Secrets`, `Windows Installer (npm run dist)`, `Project Shortcut (install.ps1, dev server :8080)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 304 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Radix UI Wrappers` to `index.tsx`, `Sidebar UI`, `pagination.tsx`, `Command Palette UI`, `Alert & Badge UI`, `desktop.ts`, `cn`, `Form Validation UI`, `Carousel UI`, `dependencies`, `sync.ts`, `Chart UI`, `Navigation Menu UI`, `Select UI`, `backup.ts`, `drawer.tsx`, `package.json`, `habits.ts`, `HabitForm.tsx`, `android.ts`, `lucide-react`?**
  _High betweenness centrality (0.242) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `RitualStore` (e.g. with `CheckinScheduler` and `RitualWidget`) actually correct?**
  _`RitualStore` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Database Migrations (supabase/migrations, drizzle)`, `Lovable MCP`, `Lovable Secrets` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `RitualWidget.java` be split into smaller, more focused modules?**
  _Cohesion score 0.07526881720430108 - nodes in this community are weakly interconnected._
- **Why does `syncAndroid()` connect `android.ts` to `index.tsx`, `desktop.ts`, `android.content.Context`, `habits.ts`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Should `Desktop Installer Config` be split into smaller, more focused modules?**
  _Cohesion score 0.05398110661268556 - nodes in this community are weakly interconnected._
- **Why does `RitualStore` connect `android.content.Context` to `RitualWidget.java`, `.render`, `android.ts`, `CheckinScheduler`, `org.json.JSONObject`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._