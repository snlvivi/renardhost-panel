import { Bot, Box, Car, EthernetPort, Flame, Gamepad2, Globe, Server as ServerIcon, Terminal, type LucideIcon } from 'lucide-react';
import { Badge, bytesToString, ProgressBar, Spinner } from '@/sdk';
import { Slot, type ServerStatMetric, type ViewProps } from '@/sdk/theme';

/**
 * RenardHost dashboard card, in the spirit of premium themes (Arix/Stellar):
 * identity and status on top, then CPU / memory / disk as progress bars.
 * A limit of 0 is unlimited, which has no percentage to show.
 */
const percent = ({ value, limit }: ServerStatMetric) => (limit > 0 ? Math.min((value / limit) * 100, 100) : null);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * The card's banner, in the spirit of premium themes (Arix): a gradient header
 * picked from the server's egg tags / docker image, with a ghost icon and the
 * game label. Original gradients only — no game artwork is bundled.
 */
function bannerFor(server: ViewProps<'dashboard.serverCard'>['server']): { label: string; Icon: LucideIcon; gradient: string } {
    const attributes = server?.attributes;
    const haystack = [...(attributes?.egg_tags ?? []), attributes?.docker_image ?? '', attributes?.invocation ?? ''].join(' ').toLowerCase();

    if (haystack.includes('minecraft') || haystack.includes('paper') || haystack.includes('spigot') || haystack.includes('java')) {
        return { label: 'Minecraft', Icon: Gamepad2, gradient: 'from-emerald-500/50 via-teal-600/25 to-card' };
    }
    if (haystack.includes('fivem') || haystack.includes('gta') || haystack.includes('cfx')) {
        return { label: 'FiveM', Icon: Car, gradient: 'from-purple-500/50 via-fuchsia-600/25 to-card' };
    }
    if (haystack.includes('rust') || haystack.includes('oxide')) {
        return { label: 'Rust', Icon: Flame, gradient: 'from-orange-600/50 via-red-600/25 to-card' };
    }
    if (haystack.includes('python')) {
        return { label: 'Python', Icon: Terminal, gradient: 'from-sky-500/50 via-blue-600/25 to-card' };
    }
    if (haystack.includes('discord') || haystack.includes('bot') || haystack.includes('node')) {
        return { label: 'Bot', Icon: Bot, gradient: 'from-indigo-500/50 via-blue-600/25 to-card' };
    }
    if (haystack.includes('ark') || haystack.includes('valheim') || haystack.includes('source') || haystack.includes('cs2')) {
        return { label: 'Source Engine', Icon: Globe, gradient: 'from-amber-500/50 via-orange-600/25 to-card' };
    }

    const tag = attributes?.egg_tags?.[0];

    return { label: tag ? capitalize(tag) : 'Server', Icon: Box, gradient: 'from-primary/40 via-primary/15 to-card' };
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
            <div className={`relative h-28 overflow-hidden bg-gradient-to-br ${banner.gradient}`}>
                <BannerIcon className='absolute -bottom-7 -right-3 size-36 rotate-12 text-white/10' aria-hidden />
                <span className='absolute bottom-3 left-4 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm'>
                    {banner.label}
                </span>
            </div>
            <div className='space-y-4 p-5'>
            <div className='flex items-start gap-3'>
                <div className='shrink-0 rounded-2xl bg-primary/15 p-2.5 text-primary'>
                    <ServerIcon className='size-5' aria-hidden />
                </div>
                <div className='min-w-0 flex-1'>
                    <p className='truncate font-semibold'>{model.name}</p>
                    {!!model.description && <p className='truncate text-xs text-muted-foreground'>{model.description}</p>}
                    <p className='mt-0.5 flex items-center gap-1.5 font-mono text-xs text-muted-foreground'>
                        <EthernetPort className='size-3.5 shrink-0' aria-hidden />
                        <span className='truncate'>{model.address ?? 'No address'}</span>
                    </p>
                </div>
                <Slot name='dashboard.serverRow.name.after' data={server} />
                {state.kind === 'ready' && (
                    <Badge
                        tone={state.power === 'running' ? 'success' : state.power === 'offline' ? 'neutral' : 'warning'}
                        variant='soft'
                    >
                        {capitalize(state.power === 'running' ? 'online' : state.power)}
                    </Badge>
                )}
                {state.kind === 'unavailable' && <Badge tone='warning'>{capitalize(state.reason.replaceAll('-', ' '))}</Badge>}
            </div>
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
