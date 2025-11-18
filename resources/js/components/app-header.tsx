import { Breadcrumbs } from '@/components/breadcrumbs';
import { Icon } from '@/components/icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from '@/components/ui/command';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { type BreadcrumbItem, type NavItem, type SharedData } from '@/types';
import { Link, usePage, router } from '@inertiajs/react';
import {
    BookOpen,
    Folder,
    LayoutGrid,
    Menu,
    Search,
    DoorOpen,
    TicketPlus,
    User,
    LaptopMinimal,
    Clock,
    Mail,
    Users,
    MapPin,
    Package,
    Handshake,
    FileText,
    Calendar,
    Settings,
    Plus,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import AppLogo from './app-logo';
import AppLogoIcon from './app-logo-icon';
import salas from '@/routes/salas';
import reservas from '@/routes/reservas';
import equipos from '@/routes/equipos';

// Estructura de menús con submenús
const menuStructure = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
        badge: null,
    },
    {
        title: 'Instalaciones',
        icon: DoorOpen,
        items: [
            {
                title: 'Salas',
                href: salas.index.url(),
                description: 'Gestiona las salas y espacios disponibles',
                icon: DoorOpen,
            },
            {
                title: 'Áreas',
                href: '/areas',
                description: 'Administra las diferentes áreas del edificio',
                icon: MapPin,
            },
            {
                title: 'Capacitadores',
                href: '/capacitadores',
                description: 'Gestiona los capacitadores disponibles',
                icon: Users,
            },
        ],
    },
    {
        title: 'Gestión',
        icon: FileText,
        items: [
            {
                title: 'Reservas',
                href: reservas.index(),
                description: 'Ver y administrar todas las reservas',
                icon: TicketPlus,
                badge: 3,
            },
            {
                title: 'Equipos',
                href: equipos.index.url(),
                description: 'Inventario de equipos tecnológicos',
                icon: LaptopMinimal,
            },
            {
                title: 'Prestaciones',
                href: '/prestaciones',
                description: 'Gestiona préstamos y devoluciones',
                icon: Handshake,
            },
        ],
    },
];

const rightNavItems: NavItem[] = [
    {
        title: 'Sitio Web',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

const activeItemStyles =
    'text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100';

interface AppHeaderProps {
    breadcrumbs?: BreadcrumbItem[];
}

// Componente ListItem para los submenús
function ListItem({
    title,
    description,
    icon: IconComponent,
    href,
    badge,
    ...props
}: {
    title: string;
    description: string;
    icon?: any;
    href: string;
    badge?: number;
}) {
    return (
        <li {...props}>
            <NavigationMenuLink asChild>
                <Link
                    href={href}
                    className="group block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            {IconComponent && (
                                <IconComponent className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-foreground" />
                            )}
                            <div className="text-sm font-medium leading-none">
                                {title}
                            </div>
                        </div>
                        {badge && (
                            <Badge
                                variant="secondary"
                                className="h-5 min-w-5 px-1.5 text-xs"
                            >
                                {badge}
                            </Badge>
                        )}
                    </div>
                    <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                        {description}
                    </p>
                </Link>
            </NavigationMenuLink>
        </li>
    );
}

export function AppHeader({ breadcrumbs = [] }: AppHeaderProps) {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const getInitials = useInitials();
    const [open, setOpen] = useState(false);

    // Command Menu con ⌘K
    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((open) => !open);
            }
        };
        document.addEventListener('keydown', down);
        return () => document.removeEventListener('keydown', down);
    }, []);

    const handleCommandSelect = (href: string) => {
        setOpen(false);
        router.visit(href);
    };

    // Verificar si una ruta está activa
    const isActive = (href: string) => {
        return page.url === href || page.url.startsWith(href);
    };

    return (
        <>
            {/* Header con blur backdrop y efectos */}
            <div className="sticky top-0 z-50 border-b border-sidebar-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="mx-auto flex h-16 items-center px-4 md:max-w-7xl">
                    {/* Mobile Menu */}
                    <div className="lg:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="mr-2 h-[34px] w-[34px] transition-all hover:scale-105"
                                >
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                className="flex h-full w-64 flex-col items-stretch justify-between bg-sidebar"
                            >
                                <SheetTitle className="sr-only">
                                    Menu de Navegación
                                </SheetTitle>
                                <SheetHeader className="flex justify-start text-left">
                                    <AppLogoIcon className="h-6 w-6 fill-current text-black dark:text-white" />
                                </SheetHeader>
                                <div className="flex h-full flex-1 flex-col space-y-4 overflow-y-auto p-4">
                                    <div className="flex h-full flex-col justify-between text-sm">
                                        <div className="flex flex-col space-y-1">
                                            {menuStructure.map((menu) => (
                                                <div key={menu.title}>
                                                    {menu.items ? (
                                                        <>
                                                            <div className="px-3 py-2 text-xs font-semibold text-muted-foreground">
                                                                {menu.title}
                                                            </div>
                                                            {menu.items.map((item) => (
                                                                <Link
                                                                    key={item.title}
                                                                    href={item.href}
                                                                    className="group flex items-center justify-between rounded-lg px-3 py-2 font-medium transition-all hover:bg-accent hover:text-accent-foreground"
                                                                >
                                                                    <div className="flex items-center space-x-2">
                                                                        {item.icon && (
                                                                            <Icon
                                                                                iconNode={item.icon}
                                                                                className="h-4 w-4 transition-transform group-hover:scale-110"
                                                                            />
                                                                        )}
                                                                        <span className="text-sm">
                                                                            {item.title}
                                                                        </span>
                                                                    </div>
                                                                    {item.badge && (
                                                                        <Badge
                                                                            variant="secondary"
                                                                            className="h-5 min-w-5 px-1 text-xs"
                                                                        >
                                                                            {item.badge}
                                                                        </Badge>
                                                                    )}
                                                                </Link>
                                                            ))}
                                                        </>
                                                    ) : (
                                                        <Link
                                                            href={menu.href}
                                                            className="group flex items-center justify-between rounded-lg px-3 py-2 font-medium transition-all hover:bg-accent hover:text-accent-foreground"
                                                        >
                                                            <div className="flex items-center space-x-2">
                                                                {menu.icon && (
                                                                    <Icon
                                                                        iconNode={menu.icon}
                                                                        className="h-5 w-5 transition-transform group-hover:scale-110"
                                                                    />
                                                                )}
                                                                <span>{menu.title}</span>
                                                            </div>
                                                            {menu.badge && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="h-5 min-w-5 px-1 text-xs"
                                                                >
                                                                    {menu.badge}
                                                                </Badge>
                                                            )}
                                                        </Link>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                        <div className="space-y-2">
                                            <Separator className="my-2" />
                                            {rightNavItems.map((item) => (
                                                <a
                                                    key={item.title}
                                                    href={
                                                        typeof item.href === 'string'
                                                            ? item.href
                                                            : item.href.url
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="group flex items-center space-x-2 rounded-lg px-3 py-2 font-medium transition-all hover:bg-accent hover:text-accent-foreground"
                                                >
                                                    {item.icon && (
                                                        <Icon
                                                            iconNode={item.icon}
                                                            className="h-5 w-5 transition-transform group-hover:scale-110"
                                                        />
                                                    )}
                                                    <span>{item.title}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>

                    {/* Logo con animación */}
                    <Link
                        href={dashboard()}
                        prefetch
                        className="group flex items-center space-x-2 transition-all hover:scale-105"
                    >
                        <AppLogo />
                    </Link>

                    {/* Desktop Navigation con Mega Menús */}
                    <div className="ml-6 hidden h-full items-center space-x-2 lg:flex">
                        <NavigationMenu className="flex h-full items-stretch">
                            <NavigationMenuList className="flex h-full items-stretch space-x-1">
                                {menuStructure.map((menu, index) => (
                                    <NavigationMenuItem
                                        key={index}
                                        className="relative flex h-full items-center"
                                    >
                                        {menu.items ? (
                                            <>
                                                <NavigationMenuTrigger
                                                    className={cn(
                                                        'h-9 transition-all hover:scale-105',
                                                        menu.items.some((item) =>
                                                            isActive(item.href)
                                                        ) && activeItemStyles
                                                    )}
                                                >
                                                    {menu.icon && (
                                                        <Icon
                                                            iconNode={menu.icon}
                                                            className="mr-2 h-4 w-4"
                                                        />
                                                    )}
                                                    {menu.title}
                                                </NavigationMenuTrigger>
                                                <NavigationMenuContent>
                                                    <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                                                        {menu.items.map((item) => (
                                                            <ListItem
                                                                key={item.title}
                                                                title={item.title}
                                                                href={item.href}
                                                                description={
                                                                    item.description
                                                                }
                                                                icon={item.icon}
                                                                badge={item.badge}
                                                            />
                                                        ))}
                                                    </ul>
                                                </NavigationMenuContent>
                                            </>
                                        ) : (
                                            <Link
                                                href={menu.href}
                                                className={cn(
                                                    navigationMenuTriggerStyle(),
                                                    isActive(menu.href) &&
                                                        activeItemStyles,
                                                    'group h-9 cursor-pointer px-3 transition-all hover:scale-105'
                                                )}
                                            >
                                                <div className="flex items-center gap-2">
                                                    {menu.icon && (
                                                        <Icon
                                                            iconNode={menu.icon}
                                                            className="mr-1 h-4 w-4 transition-transform group-hover:scale-110"
                                                        />
                                                    )}
                                                    {menu.title}
                                                    {menu.badge && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="ml-1 h-5 min-w-5 animate-pulse px-1.5 text-xs"
                                                        >
                                                            {menu.badge}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </Link>
                                        )}
                                        {menu.items &&
                                            menu.items.some((item) =>
                                                isActive(item.href)
                                            ) && (
                                                <div className="absolute bottom-0 left-0 h-0.5 w-full translate-y-px bg-gradient-to-r from-transparent via-black to-transparent dark:via-white"></div>
                                            )}
                                        {!menu.items && isActive(menu.href) && (
                                            <div className="absolute bottom-0 left-0 h-0.5 w-full translate-y-px bg-gradient-to-r from-transparent via-black to-transparent dark:via-white"></div>
                                        )}
                                    </NavigationMenuItem>
                                ))}
                            </NavigationMenuList>
                        </NavigationMenu>
                    </div>

                    {/* Right side actions */}
                    <div className="ml-auto flex items-center space-x-2">
                        <div className="relative flex items-center space-x-1">
                            {/* Command Menu Button */}
                            <TooltipProvider delayDuration={0}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="group relative h-9 w-9 cursor-pointer transition-all hover:scale-105"
                                            onClick={() => setOpen(true)}
                                        >
                                            <Search className="!size-5 opacity-80 transition-all group-hover:rotate-12 group-hover:opacity-100" />
                                            <span className="sr-only">
                                                Buscar (⌘K)
                                            </span>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="flex items-center gap-2">
                                            Buscar
                                            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                                                <span className="text-xs">⌘</span>
                                                K
                                            </kbd>
                                        </p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>

                            <Separator
                                orientation="vertical"
                                className="mx-1 hidden h-6 lg:block"
                            />

                            {/* External Links */}
                            <div className="hidden lg:flex">
                                {rightNavItems.map((item) => (
                                    <TooltipProvider
                                        key={item.title}
                                        delayDuration={0}
                                    >
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <a
                                                    href={
                                                        typeof item.href ===
                                                        'string'
                                                            ? item.href
                                                            : item.href.url
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="group ml-1 inline-flex h-9 w-9 items-center justify-center rounded-md bg-transparent p-0 text-sm font-medium text-accent-foreground ring-offset-background transition-all hover:scale-105 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                                                >
                                                    <span className="sr-only">
                                                        {item.title}
                                                    </span>
                                                    {item.icon && (
                                                        <Icon
                                                            iconNode={item.icon}
                                                            className="size-5 opacity-80 transition-all group-hover:rotate-12 group-hover:opacity-100"
                                                        />
                                                    )}
                                                </a>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>{item.title}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                ))}
                            </div>
                        </div>

                        <Separator orientation="vertical" className="mx-1 h-6" />

                        {/* User Avatar con HoverCard */}
                        <HoverCard openDelay={200}>
                            <HoverCardTrigger asChild>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="size-10 rounded-full p-1 transition-all hover:scale-105 hover:ring-2 hover:ring-ring hover:ring-offset-2"
                                        >
                                            <Avatar className="size-8 overflow-hidden rounded-full">
                                                <AvatarImage
                                                    src={auth.user.avatar}
                                                    alt={auth.user.name}
                                                />
                                                <AvatarFallback className="rounded-lg">
                                                    {getInitials(auth.user.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        className="w-56"
                                        align="end"
                                    >
                                        <UserMenuContent user={auth.user} />
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </HoverCardTrigger>
                            <HoverCardContent
                                className="w-80"
                                align="end"
                                side="bottom"
                            >
                                <div className="flex justify-between space-x-4">
                                    <Avatar className="h-12 w-12">
                                        <AvatarImage
                                            src={auth.user.avatar}
                                            alt={auth.user.name}
                                        />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                                            {getInitials(auth.user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 space-y-1">
                                        <h4 className="text-sm font-semibold">
                                            {auth.user.name}
                                        </h4>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Mail className="h-3 w-3" />
                                            <p>{auth.user.email}</p>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Clock className="h-3 w-3" />
                                            <p>Activo ahora</p>
                                        </div>
                                    </div>
                                </div>
                            </HoverCardContent>
                        </HoverCard>
                    </div>
                </div>
            </div>

            {/* Command Dialog - Búsqueda Global */}
            <CommandDialog open={open} onOpenChange={setOpen}>
                <CommandInput placeholder="Buscar salas, reservas, equipos..." />
                <CommandList>
                    <CommandEmpty>No se encontraron resultados.</CommandEmpty>
                    {menuStructure.map((menu) =>
                        menu.items ? (
                            <CommandGroup key={menu.title} heading={menu.title}>
                                {menu.items.map((item) => (
                                    <CommandItem
                                        key={item.title}
                                        onSelect={() =>
                                            handleCommandSelect(item.href)
                                        }
                                        className="cursor-pointer"
                                    >
                                        {item.icon && (
                                            <Icon
                                                iconNode={item.icon}
                                                className="mr-2 h-4 w-4"
                                            />
                                        )}
                                        <span>{item.title}</span>
                                        {item.badge && (
                                            <Badge
                                                variant="secondary"
                                                className="ml-auto"
                                            >
                                                {item.badge}
                                            </Badge>
                                        )}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        ) : (
                            <CommandGroup key={menu.title}>
                                <CommandItem
                                    onSelect={() =>
                                        handleCommandSelect(menu.href)
                                    }
                                    className="cursor-pointer"
                                >
                                    {menu.icon && (
                                        <Icon
                                            iconNode={menu.icon}
                                            className="mr-2 h-4 w-4"
                                        />
                                    )}
                                    <span>{menu.title}</span>
                                </CommandItem>
                            </CommandGroup>
                        )
                    )}
                    <CommandSeparator />
                    <CommandGroup heading="Acciones Rápidas">
                        <CommandItem className="cursor-pointer">
                            <Plus className="mr-2 h-4 w-4" />
                            <span>Nueva Reserva</span>
                        </CommandItem>
                        <CommandItem className="cursor-pointer">
                            <Plus className="mr-2 h-4 w-4" />
                            <span>Agregar Equipo</span>
                        </CommandItem>
                        <CommandItem className="cursor-pointer">
                            <Plus className="mr-2 h-4 w-4" />
                            <span>Nueva Sala</span>
                        </CommandItem>
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup heading="Enlaces">
                        {rightNavItems.map((item) => (
                            <CommandItem
                                key={item.title}
                                onSelect={() => {
                                    window.open(
                                        typeof item.href === 'string'
                                            ? item.href
                                            : item.href.url,
                                        '_blank'
                                    );
                                    setOpen(false);
                                }}
                                className="cursor-pointer"
                            >
                                {item.icon && (
                                    <Icon
                                        iconNode={item.icon}
                                        className="mr-2 h-4 w-4"
                                    />
                                )}
                                <span>{item.title}</span>
                            </CommandItem>
                        ))}
                    </CommandGroup>
                </CommandList>
            </CommandDialog>

            {/* Breadcrumbs con animación */}
            {breadcrumbs.length > 1 && (
                <div className="flex w-full border-b border-sidebar-border/70 bg-muted/30">
                    <div className="mx-auto flex h-12 w-full items-center justify-start px-4 text-neutral-500 md:max-w-7xl">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            )}
        </>
    );
}