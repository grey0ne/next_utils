'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { LogOut, Menu as MenuIcon } from 'lucide-react';
import { untypedApiRequest } from '@/next_utils/apiClient';
import { Link, usePathname } from '@/next_utils/i18n/navigation';
import { AuthProviderParams } from '@/next_utils/login/types';
import { useUserDataFromCookie, UserState } from '@/next_utils/userDataClient';
import { CountBadge } from '@/next_utils/ui/components/Badge';
import { IconButton } from '@/next_utils/ui/components/Button';
import { Sheet, Tooltip } from '@/next_utils/ui/components/Overlays';
import { Separator } from '@/next_utils/ui/components/PageHeader';
import { LocaleList, LocaleSelector } from '@/next_utils/ui/components/header/LocaleSelector';
import { LoginModalButton } from '@/next_utils/ui/login/LoginModal';
import { cn } from '@/next_utils/ui/cn';

export type HeaderLink = {
    url: string;
    label: string;
    external?: boolean;
    needAuth?: boolean;
    needAdmin?: boolean;
    count?: number;
};

export function logout(): void {
    untypedApiRequest('/api/auth/logout', 'post', {}).then(() => {
        window.location.reload();
    });
}

function isActive(pathname: string, url: string): boolean {
    return url === '/' ? pathname === '/' : pathname === url || pathname.startsWith(`${url}/`);
}

function HeaderNavLink({ link, active, mobile, onClick }: { link: HeaderLink, active: boolean, mobile?: boolean, onClick?: () => void }) {
    const className = mobile
        ? cn('flex h-11 items-center justify-between rounded-lg px-3 text-sm font-medium hover:bg-accent', active && 'bg-accent')
        : cn(
            'flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors',
            active ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
        );
    const content = <>{link.label}<CountBadge count={link.count} /></>;
    if (link.external) {
        return <a href={link.url} className={className} onClick={onClick}>{content}</a>;
    }
    return <Link href={link.url} prefetch={false} className={className} onClick={onClick}>{content}</Link>;
}

/** Sticky site header: logo and title, links of the user's access, locale, user, sign-in / sign-out; a side sheet below md */
export function AppHeader({ title, logo, links = [], authProviders = [], homeUrl = '/', actions }: {
    title: string,
    logo?: React.ReactNode,
    links?: HeaderLink[],
    authProviders?: AuthProviderParams[],
    homeUrl?: string,
    actions?: React.ReactNode,
}) {
    const tNav = useTranslations('NavigationHeader');
    const t = useTranslations('ui');
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const { userData, userState } = useUserDataFromCookie();
    const isAuthenticated = userState === UserState.AUTHENTICATED;
    const isLoading = userState === UserState.LOADING;
    const visibleLinks = links.filter((link) => {
        if (link.needAuth && !userData) {
            return false;
        }
        return !(link.needAdmin && !userData?.is_superuser);
    });
    const username: string = userData?.username ?? '';
    return (
        <header className="sticky top-0 z-40 border-b bg-card/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6">
                <Link
                    href={homeUrl}
                    prefetch={false}
                    className="flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
                >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground [&_svg]:size-4">
                        {logo ?? title.slice(0, 1)}
                    </span>
                    <span className="truncate font-semibold">{title}</span>
                </Link>
                <nav className="hidden items-center gap-0.5 md:flex">
                    {visibleLinks.map((link) => (
                        <HeaderNavLink key={link.url} link={link} active={!link.external && isActive(pathname, link.url)} />
                    ))}
                </nav>
                <div className="ml-auto flex items-center gap-1">
                    {actions}
                    <div className={cn(isAuthenticated && 'hidden md:block')}><LocaleSelector /></div>
                    {isAuthenticated && username && (
                        <span className="hidden items-center gap-2 pl-1 text-sm font-medium md:flex">
                            <span className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-soft-foreground uppercase">
                                {username.slice(0, 2)}
                            </span>
                            {username}
                        </span>
                    )}
                    {!isAuthenticated && !isLoading && <LoginModalButton enabledProviders={authProviders} />}
                    {isAuthenticated && (
                        <Tooltip content={tNav('logout')}>
                            <IconButton aria-label={tNav('logout')} className="hidden md:inline-flex" onClick={logout}>
                                <LogOut />
                            </IconButton>
                        </Tooltip>
                    )}
                    {isAuthenticated && (
                        <IconButton aria-label={t('menu')} className="relative md:hidden" onClick={() => setMenuOpen(true)}>
                            <MenuIcon />
                            {visibleLinks.some((link) => link.count) && (
                                <span className="absolute top-2 right-2 size-2 rounded-full bg-danger ring-2 ring-card" />
                            )}
                        </IconButton>
                    )}
                </div>
            </div>
            {isAuthenticated && (
                <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={username || title}>
                    <nav className="flex flex-col gap-0.5">
                        {visibleLinks.map((link) => (
                            <HeaderNavLink
                                key={link.url}
                                link={link}
                                mobile
                                active={!link.external && isActive(pathname, link.url)}
                                onClick={() => setMenuOpen(false)}
                            />
                        ))}
                        <button
                            type="button"
                            onClick={logout}
                            className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-danger hover:bg-accent"
                        >
                            <LogOut className="size-4" />{tNav('logout')}
                        </button>
                        <Separator className="my-2" />
                        <LocaleList onSelect={() => setMenuOpen(false)} />
                    </nav>
                </Sheet>
            )}
        </header>
    );
}
