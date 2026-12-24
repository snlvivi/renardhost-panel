import { Alert, ServerContentBlock } from '@/sdk';
import { Slot, View, type ServerConsoleModel, type ViewProps } from '@/sdk/theme';

const notices = {
    maintenance: 'The node of this server is currently under maintenance and all actions are unavailable.',
    installing: 'This server is currently running its installation process and most actions are unavailable.',
    transferring: 'This server is currently being transferred to another node and all actions are unavailable.',
} satisfies Record<NonNullable<ServerConsoleModel['notice']>, string>;

export default function ConsolePage({ model, active, className }: ViewProps<'page.server.console'>) {
    return (
        <ServerContentBlock title={active ? 'Console' : undefined} className={className}>
            {model.notice && (
                <Alert type='warning' className='mb-4'>
                    {notices[model.notice]}
                </Alert>
            )}
            <Slot name='server.console.before' data={model.server} />
            {/* RenardHost: server banner header, in the spirit of premium themes (Arix). */}
            <div className='mb-4 flex flex-wrap items-end justify-between gap-4 rounded-[10px] border border-border bg-gradient-to-r from-primary/20 via-card to-card p-5 sm:p-6'>
                <div className='min-w-0'>
                    <h1 className='font-header text-2xl font-semibold leading-tight line-clamp-1'>{model.name}</h1>
                    {!!model.description && <p className='mt-1 text-sm text-muted-foreground line-clamp-2'>{model.description}</p>}
                </div>
                <View name='server.power' className='w-full shrink-0 sm:w-72' />
            </div>
            <div className='grid grid-cols-4 gap-2 sm:gap-4 mb-4'>
                <div className='flex col-span-4 lg:col-span-3'>
                    <View name='server.terminal' />
                </div>
                <View name='server.stats' className='col-span-4 lg:col-span-1 order-last lg:order-0' />
            </div>
            <View name='server.graphs' />
            <Slot name='server.console.after' data={model.server} />
            {model.features.map((name) => (
                <View key={name} name={name} />
            ))}
        </ServerContentBlock>
    );
}
