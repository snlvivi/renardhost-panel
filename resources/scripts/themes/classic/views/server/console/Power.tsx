import { Play, Power as PowerIcon, RotateCcw, Square } from 'lucide-react';
import { Button, Dialog } from '@/sdk';
import { Slot, type ViewProps } from '@/sdk/theme';

export default function Power({ model, className }: ViewProps<'server.power'>) {
    const { permissions, enabled, actions } = model;

    return (
        <div className={className}>
            <Slot name='server.console.power.before' data={model.server} />
            {(permissions.start || permissions.stop || permissions.restart) && (
                <div className='flex sm:justify-end space-x-2'>
                    {permissions.start && (
                        <Button color='green' className='flex-1' disabled={!enabled.start} onClick={actions.start}>
                            <Play className='size-4' aria-hidden /> Start
                        </Button>
                    )}
                    {permissions.restart && (
                        <Button color='grey' className='flex-1' disabled={!enabled.restart} onClick={actions.restart}>
                            <RotateCcw className='size-4' aria-hidden /> Restart
                        </Button>
                    )}
                    {permissions.stop &&
                        (model.killable ? (
                            <Dialog.ConfirmTrigger
                                key='killable'
                                hideCloseIcon
                                title='Forcibly Stop Process'
                                confirm='Continue'
                                trigger={({ onClick }) => (
                                    <Button.Danger className='flex-1' disabled={!enabled.kill} onClick={onClick}>
                                        <PowerIcon className='size-4' aria-hidden /> Kill
                                    </Button.Danger>
                                )}
                                onConfirmed={(_event, close) => {
                                    close();
                                    actions.kill();
                                }}
                            >
                                Forcibly stopping a server can lead to data corruption.
                            </Dialog.ConfirmTrigger>
                        ) : (
                            <Button.Danger
                                key='stoppable'
                                className='flex-1'
                                disabled={!enabled.stop}
                                onClick={actions.stop}
                            >
                                <Square className='size-4' aria-hidden /> Stop
                            </Button.Danger>
                        ))}
                </div>
            )}
            <Slot name='server.console.power.after' data={model.server} />
        </div>
    );
}
