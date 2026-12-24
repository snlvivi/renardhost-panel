import { Bot, Box, Car, EthernetPort, Flame, Gamepad2, Globe, Terminal, type LucideIcon } from 'lucide-react';
import { Badge, bytesToString, ProgressBar, Spinner } from '@/sdk';
import { Slot, type ServerStatMetric, type ViewProps } from '@/sdk/theme';

/**
 * RenardHost server card, modeled on Arix's "Banner" card: the server name and
 * its status pill sit on a banner header, the address and usage below it.
 * The v1 theme used an egg image column the v2 client API does not expose, so
 * the banner is a per-egg gradient header instead — same layout, no artwork.
 */
const percent = ({ value, limit }: ServerStatMetric) => (limit > 0 ? Math.min((value / limit) * 100, 100) : null);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function bannerFor(server: ViewProps<'dashboard.serverCard'>['server']): { Icon: LucideIcon; gradient: string } {
    const attributes = server?.attributes;
    const haystack = [...(attributes?.egg_tags ?? []), attributes?.docker_image ?? '', attributes?.invocation ?? ''].join(' ').toLowerCase();

    if (haystack.includes('minecraft') || haystack.includes('paper') || haystack.includes('spigot') || haystack.includes('java')) {
        return { Icon: Gamepad2, gradient: 'from-emerald-500/50 via-teal-600/25 to-card' };
    }
    if (haystack.includes('fivem') || haystack.includes('gta') || haystack.includes('cfx')) {
        return { Icon: Car, gradient: 'from-purple-500/50 via-fuchsia-600/25 to-card' };
    }
    if (haystack.includes('rust') || haystack.includes('oxide')) {
        return { Icon: Flame, gradient: 'from-orange-600/50 via-red-600/25 to-card' };
    }
    if (haystack.includes('python')) {
        return { Icon: Terminal, gradient: 'from-sky-500/50 via-blue-600/25 to-card' };
    }
    if (haystack.includes('discord') || haystack.includes('bot') || haystack.includes('node')) {
        return { Icon: Bot, gradient: 'from-indigo-500/50 via-blue-600/25 to-card' };
    }
    if (haystack.includes('ark') || haystack.includes('valheim') || haystack.includes('source') || haystack.includes('cs2')) {
        return { Icon: Globe, gradient: 'from-amber-500/50 via-orange-600/25 to-card' };
    }

    return { Icon: Box, gradient: 'from-primary/40 via-primary/15 to-card' };
}

function Usage({ label, text, limitText, metric }: { label: string; text: string; limitText: string; metric: ServerStatMetric }) {
    const pct = percent(metric);

    return (
        <div className='space-y-1.5'>
            <div className='flex items-baseline justify-between text-xs'>
                <span className='font-medium uppercase tracking-wide text-muted-foreground'>{label}</span>
                <span className='text-muted-foreground'>
                    {text} <span className='opacity-70'>/ {limitText}</span>
                </span>
            </div>
            {pct === null ? (
                // Unlimited limit: no percentage exists. A translucent full track reads
                // as "no ceiling" instead of an empty, broken-looking bar.
                <div className='h-2 w-full overflow-hidden rounded-sm bg-sunken' role='progressbar' aria-label={label}>
                    <div className='h-full w-full bg-primary/15' />
                </div>
            ) : (
                <ProgressBar value={pct} label={label} tone={metric.alarm ?? 'accent'} />
            )}
        </div>
    );
}

export default function ServerCard({ model, server }: ViewProps<'dashboard.serverCard'>) {
    const { state } = model;
    const banner = bannerFor(server);
    const BannerIcon = banner.Icon;

    return (
        <div>
            <div className={`relative overflow-hidden bg-gradient-to-br ${banner.gradient}`}>
                <BannerIcon className='absolute -bottom-7 -right-3 size-36 rotate-12 text-white/10' aria-hidden />
                <div className='relative flex items-start justify-between gap-3 px-6 pb-10 pt-5'>
                    <p className='min-w-0 truncate text-lg font-semibold text-white drop-shadow'>{model.name}</p>
                    {state.kind === 'ready' && (
                        <Badge
                            tone={state.power === 'running' ? 'success' : state.power === 'offline' ? 'danger' : 'warning'}
                            variant='soft'
                            className='shrink-0'
                        >
                            {capitalize(state.power === 'running' ? 'online' : state.power)}
                        </Badge>
                    )}
                    {state.kind === 'unavailable' && (
                        <Badge tone='warning' className='shrink-0'>
                            {capitalize(state.reason.replaceAll('-', ' '))}
                        </Badge>
                    )}
                </div>
            </div>
            <div className='space-y-4 px-6 pb-5 pt-4'>
                <div className='flex items-center justify-between gap-3'>
                    <p className='flex min-w-0 items-center gap-1.5 font-mono text-xs text-muted-foreground'>
                        <EthernetPort className='size-3.5 shrink-0' aria-hidden />
                        <span className='truncate'>
                            <span className='font-sans font-light'>IP:</span> {model.address ?? 'No address'}
                        </span>
                    </p>
                    <Slot name='dashboard.serverRow.name.after' data={server} />
                </div>
                {!!model.description && <p className='truncate text-xs text-muted-foreground'>{model.description}</p>}
                {state.kind === 'loading' && <Spinner size='small' />}
                {state.kind === 'ready' && (
                    <div className='space-y-3 border-t border-border pt-4'>
                        <Usage
                            label='CPU'
                            text={`${state.cpu.value.toFixed(0)}%`}
                            limitText={state.cpu.limit === 0 ? '∞' : `${state.cpu.limit}%`}
                            metric={state.cpu}
                        />
                        <Usage
                            label='Memory'
                            text={bytesToString(state.memory.value)}
                            limitText={state.memory.limit === 0 ? '∞' : bytesToString(state.memory.limit)}
                            metric={state.memory}
                        />
                        <Usage
                            label='Disk'
                            text={bytesToString(state.disk.value)}
                            limitText={state.disk.limit === 0 ? '∞' : bytesToString(state.disk.limit)}
                            metric={state.disk}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
