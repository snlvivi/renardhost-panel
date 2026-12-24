import { Layers, LogOut, Moon, Sun, UserCog } from 'lucide-react';
import { Avatar, DropdownMenu, Icon, PanelLink, SpinnerOverlay, Tooltip } from '@/sdk';
import { Main, Slot, View, type AppLayoutLink, type AppLayoutModel, type ViewProps } from '@/sdk/theme';

const navItemClass = [
    'flex h-full shrink-0 items-center px-3 sm:px-6 no-underline text-muted-foreground cursor-pointer',
    'transition-[background-color,border-color,color,box-shadow] duration-150 hover:bg-popover hover:border-border active:bg-popover/80',
    'hover:text-foreground active:text-foreground',
    'hover:shadow-navigation-active active:shadow-navigation-active',
    'data-[status=active]:shadow-navigation-active',
].join(' ');

/*
 * RenardHost sidebar (in the spirit of premium themes like Arix/Stellar):
 * brand on top, sectioned navigation with an orange active edge, and the
 * signed-in user pinned to the bottom. Below `lg` the classic top bar stays.
 */
const sidebarItemClass = [
    // Arix's flush rows: full-width hover/active wash ending in the album primary,
    // with a primary right edge on the active item instead of a pill background.
    'flex items-center gap-2 border-r-2 border-transparent px-5 py-2.5 text-sm no-underline duration-300',
    'text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
    'data-[status=active]:border-primary data-[status=active]:font-medium data-[status=active]:text-sidebar-accent-foreground',
    'data-[status=active]:bg-[linear-gradient(90deg,transparent_0%,color-mix(in_srgb,var(--primary)_30%,transparent)_100%)]',
    'data-[status=active]:[&>svg]:text-primary',
].join(' ');

const sidebarIconButtonClass =
    'flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground';

const schemeLabels = { dark: 'Dark', light: 'Light' } as const;

function LinkIcon({ link, user }: { link: AppLayoutLink; user: AppLayoutModel['user'] }) {
    if (link.id === 'account') {
        return (
            <span className='flex items-center w-5 h-5'>
                <Avatar name={user.uuid} image={user.avatar} />
            </span>
        );
    }

    return <Icon icon={link.id === 'admin' ? UserCog : Layers} />;
}

/** Only rendered when the theme offers more than one scheme. */
function SchemeMenu({
    model,
    setScheme,
    triggerClassName = navItemClass,
}: {
    model: AppLayoutModel;
    setScheme: NonNullable<AppLayoutModel['setScheme']>;
    triggerClassName?: string;
}) {
    return (
        <DropdownMenu
            triggerClassName={triggerClassName}
            triggerContent={
                <>
                    <Icon icon={model.scheme === 'light' ? Sun : Moon} aria-hidden />
                    <span className='sr-only'>Color scheme</span>
                </>
            }
        >
            {model.schemes.map((scheme) => (
                <DropdownMenu.Item key={scheme} checked={scheme === model.preference} onClick={() => setScheme(scheme)}>
                    {schemeLabels[scheme]}
                </DropdownMenu.Item>
            ))}
            <DropdownMenu.Item checked={model.preference === 'system'} onClick={() => setScheme('system')}>
                System
            </DropdownMenu.Item>
        </DropdownMenu>
    );
}

function Brand({ model, compact = false }: { model: AppLayoutModel; compact?: boolean }) {
    return (
        <PanelLink
            destination={{ to: '/' }}
            className={
                compact
                    ? 'flex items-center min-w-0 px-4 no-underline text-foreground'
                    : 'flex items-center gap-3 px-5 pb-2 pt-6 no-underline text-foreground'
            }
        >
            {!!model.brand.logoUrl && (
                <img src={model.brand.logoUrl} alt={model.brand.name} className={compact ? 'h-8 w-auto shrink-0' : 'h-9 w-auto shrink-0'} />
            )}
            <span className={compact ? 'ml-2 hidden truncate font-header text-lg font-medium min-[420px]:inline' : 'truncate font-header text-lg font-semibold tracking-normal'}>
                {model.brand.name}
            </span>
        </PanelLink>
    );
}

function Sidebar({ model }: { model: AppLayoutModel }) {
    return (
        <aside className='sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex'>
            <Brand model={model} />
            <div className='px-3 pt-4'>
                <Slot name='nav.items.before' />
                <View name='app.search' className={sidebarItemClass} />
            </div>
            <div className='px-5 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground'>Menu</div>
            <nav className='flex flex-col' aria-label='Primary'>
                {model.links.map((link) => (
                    <PanelLink key={link.id} destination={link.destination} exact={link.exact} className={sidebarItemClass}>
                        <LinkIcon link={link} user={model.user} />
                        <span className='truncate'>{link.label}</span>
                    </PanelLink>
                ))}
            </nav>
            <div className='mt-auto px-5 pb-4'>
                <hr className='mx-0 mb-4 border-sidebar-border' />
                <div className='flex items-center gap-3'>
                    <span className='flex size-9 shrink-0'>
                        <Avatar name={model.user.uuid} image={model.user.avatar} />
                    </span>
                    <div className='min-w-0 flex-1'>
                        <p className='truncate text-sm font-medium text-sidebar-foreground'>{model.user.username}</p>
                        <p className='truncate text-xs text-muted-foreground'>{model.user.email}</p>
                    </div>
                    {model.setScheme && <SchemeMenu model={model} setScheme={model.setScheme} triggerClassName={sidebarIconButtonClass} />}
                    <button type='button' aria-label='Sign Out' onClick={model.signOut} className={sidebarIconButtonClass}>
                        <Icon icon={LogOut} />
                    </button>
                </div>
                <Slot name='nav.items.after' />
            </div>
        </aside>
    );
}

function MobileBar({ model }: { model: AppLayoutModel }) {
    return (
        <div className='w-full bg-background shadow-md lg:hidden'>
            <div className='mx-auto flex h-14 w-full max-w-panel items-center'>
                <div className='min-w-0 flex-1'>
                    <Brand model={model} compact />
                </div>
                <div className='flex h-full shrink-0 items-center justify-center'>
                    <Slot name='nav.items.before' />
                    <View name='app.search' className={navItemClass} />
                    {model.links.map((link) => (
                        <Tooltip key={link.id} placement='bottom' content={link.label}>
                            <PanelLink destination={link.destination} exact={link.exact} className={navItemClass} aria-label={link.label}>
                                <LinkIcon link={link} user={model.user} />
                            </PanelLink>
                        </Tooltip>
                    ))}
                    {model.setScheme && <SchemeMenu model={model} setScheme={model.setScheme} />}
                    <Tooltip placement='bottom' content='Sign Out'>
                        <button type='button' aria-label='Sign Out' onClick={model.signOut} className={navItemClass}>
                            <Icon icon={LogOut} />
                        </button>
                    </Tooltip>
                    <Slot name='nav.items.after' />
                </div>
            </div>
        </div>
    );
}

export default function AppLayout({ model, className, children }: ViewProps<'layout.app'>) {
    return (
        <div className={className}>
            <SpinnerOverlay visible={model.signingOut} />
            <div className='flex min-h-screen'>
                <Sidebar model={model} />
                <div className='flex min-w-0 flex-1 flex-col'>
                    <MobileBar model={model} />
                    <Main>{children}</Main>
                </div>
            </div>
        </div>
    );
}
