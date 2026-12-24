import { Play, RotateCcw, Server as ServerIcon, Square } from 'lucide-react';
import {
    Button,
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
    NewLinkButton,
    Pagination,
    PanelLink,
    Spinner,
    Switch,
} from '@/sdk';
import { Slot, View, type ServerListItem, type ServerListModel, type ViewProps } from '@/sdk/theme';

/**
 * RenardHost dashboard: the servers as a grid of cards (premium-theme style),
 * each with its usage bars and power buttons outside the card's link.
 * The header carries the RenardHost identity and the panel totals.
 */
function PowerButtons({ item }: { item: ServerListItem }) {
    const { state, permissions, actions, sending } = item;

    if (state.kind !== 'ready') {
        return null;
    }

    return (
        <div className='flex gap-2'>
            {state.power === 'offline'
                ? permissions.start && (
                      <Button size='xsmall' color='green' disabled={sending} onClick={actions.start}>
                          <Play className='size-3.5' aria-hidden /> Start
                      </Button>
                  )
                : [
                      permissions.restart && (
                          <Button key='restart' size='xsmall' color='grey' disabled={sending} onClick={actions.restart}>
                              <RotateCcw className='size-3.5' aria-hidden /> Restart
                          </Button>
                      ),
                      permissions.stop && (
                          <Button key='stop' size='xsmall' color='red' disabled={sending} onClick={actions.stop}>
                              <Square className='size-3.5' aria-hidden /> Stop
                          </Button>
                      ),
                  ]}
        </div>
    );
}

function ServerTile({ item }: { item: ServerListItem }) {
    const { server } = item;

    return (
        <li className='flex flex-col overflow-hidden rounded-[10px] border border-border bg-card transition-colors hover:border-primary/60'>
            <Slot name='dashboard.serverRow.before' data={server} />
            <PanelLink
                destination={{ to: '/server/$id', params: { id: item.identifier } }}
                aria-label={item.name}
                className='text-foreground no-underline'
            >
                <View name='dashboard.serverCard' server={server} />
            </PanelLink>
            <div className='px-5'>
                <Slot name='dashboard.serverRow.metrics.after' data={server} />
            </div>
            <div className='mt-auto px-5 pb-5'>
                <PowerButtons item={item} />
            </div>
            <Slot name='dashboard.serverRow.after' data={server} />
        </li>
    );
}

function NoServers({ model }: { model: ServerListModel }) {
    const others = model.scope === 'others';

    return (
        <Empty className='border bg-card'>
            <EmptyHeader>
                <EmptyMedia variant='icon'>
                    <ServerIcon />
                </EmptyMedia>
                <EmptyTitle>{others ? 'No other servers' : 'No servers yet'}</EmptyTitle>
                <EmptyDescription>
                    {others
                        ? 'There are no servers owned by other users.'
                        : 'Servers you own or are invited to will appear here.'}
                </EmptyDescription>
            </EmptyHeader>
            {model.canCreateServers && (
                <EmptyContent>
                    <NewLinkButton to='/panel/servers/new'>New server</NewLinkButton>
                </EmptyContent>
            )}
        </Empty>
    );
}

export default function ServerList({ model, className }: ViewProps<'dashboard.serverList'>) {
    const others = model.scope === 'others';
    const { pagination, totals } = model;

    return (
        <div className={className}>
            <div className='mb-5 rounded-[10px] border border-border bg-gradient-to-r from-primary/20 via-card to-card p-5 sm:p-6'>
                <div className='flex flex-wrap items-center gap-4'>
                    <img src='/renardhost/logo.svg' alt='' className='size-12 shrink-0' />
                    <div className='min-w-0 flex-1'>
                        <h1 className='text-xl font-semibold tracking-normal'>Servers</h1>
                        <p className='text-sm text-muted-foreground'>
                            {totals.servers} servers · {totals.runningOnPage} running now
                        </p>
                    </div>
                    {model.canViewOthers && (
                        <Switch
                            checked={others}
                            onChange={() => model.actions.setScope(others ? 'mine' : 'others')}
                            label={others ? "Showing others' servers" : 'Showing your servers'}
                            controlPosition='end'
                            className='gap-2'
                        />
                    )}
                </div>
            </div>
            <Slot name='dashboard.before' />
            {pagination ? (
                <Pagination
                    data={{
                        data: [...model.servers],
                        meta: {
                            pagination: {
                                total: pagination.total,
                                count: pagination.count,
                                per_page: pagination.perPage,
                                current_page: pagination.currentPage,
                                total_pages: pagination.totalPages,
                            },
                        },
                    }}
                    onPageSelect={model.actions.setPage}
                >
                    {({ items }) =>
                        items.length > 0 ? (
                            <ul className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                                {items.map((item) => (
                                    <ServerTile key={item.uuid} item={item} />
                                ))}
                            </ul>
                        ) : (
                            <NoServers model={model} />
                        )
                    }
                </Pagination>
            ) : (
                <Spinner centered size='large' />
            )}
            <Slot name='dashboard.after' />
        </div>
    );
}
