// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect, useRef, useState} from 'react';
import type {Store} from 'redux';

import type {GlobalState} from '@mattermost/types/store';

import {AdminSettings} from './AdminSettings';
import type {IframeItem} from './AdminSettings';
import manifest from './manifest';
import type {PluginRegistry} from './types/mattermost-webapp';

const configEvent = `custom_${manifest.id}_config_updated`;
let setActiveModal: ((item: IframeItem | null) => void) | undefined;

function openModal(item: IframeItem) {
    setActiveModal?.(item);
}

function TriggerIcon({item}: {item: IframeItem}) {
    if (item.iconType === 'image' && item.iconValue) {
        return (
            <img
                src={item.iconValue}
                alt=''
                style={{width: 18, height: 18, objectFit: 'contain'}}
            />
        );
    }
    if (item.iconType === 'text') {
        return <span>{item.iconValue || item.title}</span>;
    }
    const icon = (/^icon-[a-z0-9-]+$/).test(item.iconValue) ? item.iconValue : 'icon-web';
    return (
        <i
            className={`icon ${icon}`}
            aria-hidden='true'
        />
    );
}

function appBarIcon(item: IframeItem) {
    if (item.iconType === 'image' && item.iconValue) {
        return item.iconValue;
    }

    // The App Bar accepts image URLs, so render labels as image data.
    const label = item.iconType === 'text' ? item.iconValue || item.title : '🌐';
    const escaped = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><text x="16" y="21" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#1875f0"${label.length > 4 ? ' textLength="30" lengthAdjust="spacingAndGlyphs"' : ''}>${escaped}</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function IframeFrame({item}: {item: IframeItem}) {
    return (
        <iframe
            src={item.url}
            title={item.title}
            style={{width: '100%', height: '100%', border: 0, display: 'block'}}
            allow='clipboard-read; clipboard-write'
        />
    );
}

function IframeModalRoot() {
    const [active, setActive] = useState<IframeItem | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        setActiveModal = setActive;
        return () => {
            setActiveModal = undefined;
        };
    }, []);

    useEffect(() => {
        if (active && !dialog.current?.open) {
            dialog.current?.showModal();
        }
    }, [active]);

    if (!active) {
        return null;
    }

    return (
        <dialog
            ref={dialog}
            aria-label={active.title}
            onClose={() => setActive(null)}
            style={{
                width: '85vw',
                height: '85vh',
                maxWidth: 'none',
                maxHeight: 'none',
                background: 'var(--center-channel-bg, #fff)',
                color: 'var(--center-channel-color)',
                border: 0,
                borderRadius: 8,
                padding: 0,
            }}
        >
            <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
                <div style={{padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <strong>{active.title}</strong>
                    <button
                        type='button'
                        className='btn btn-sm btn-tertiary'
                        onClick={() => dialog.current?.close()}
                    >
                        {'Close'}
                    </button>
                </div>
                <div style={{flex: 1, minHeight: 0}}>
                    <IframeFrame item={active}/>
                </div>
            </div>
        </dialog>
    );
}

class IframeHubPlugin {
    private registeredIds: string[] = [];
    private requestId = 0;
    private cleanup?: () => void;

    initialize(registry: PluginRegistry, store: Store<GlobalState>) {
        registry.registerAdminConsoleCustomSetting('iframes', AdminSettings);
        const modalId = registry.registerRootComponent(IframeModalRoot);
        const refresh = () => {
            this.syncIframes(registry, store).catch((error) => {
                // eslint-disable-next-line no-console
                console.error('Could not load app launchers', error);
            });
        };
        registry.registerWebSocketEventHandler(configEvent, refresh);
        registry.registerReconnectHandler(refresh);
        this.cleanup = () => {
            registry.unregisterWebSocketEventHandler(configEvent);
            registry.unregisterReconnectHandler();
            registry.unregisterComponent(modalId);
            this.clearLaunchers(registry);
        };
        refresh();
    }

    uninitialize() {
        this.requestId++;
        this.cleanup?.();
        this.cleanup = undefined;
    }

    private clearLaunchers(registry: PluginRegistry) {
        for (const id of this.registeredIds) {
            registry.unregisterComponent(id);
        }
        this.registeredIds = [];
    }

    private async syncIframes(registry: PluginRegistry, store: Store<GlobalState>) {
        const requestId = ++this.requestId;
        const subpath = window.publicPath?.replace(/\/static\/$/, '') || '';
        const response = await fetch(`${subpath}/plugins/${manifest.id}/api/v1/iframes`);
        if (!response.ok) {
            return;
        }

        const items: IframeItem[] = await response.json();
        if (requestId !== this.requestId || !Array.isArray(items)) {
            return;
        }

        const appBarEnabled = store.getState().entities.general.config.DisableAppBar === 'false';
        const hasAppBarItems = appBarEnabled && items.some((item) => item.placement === 'app_bar');
        this.clearLaunchers(registry);
        for (const item of items) {
            let onTrigger: () => void;
            switch (item.displayMode) {
            case 'current_tab':
                onTrigger = () => window.location.assign(item.url);
                break;
            case 'new_tab':
                onTrigger = () => {
                    window.open(item.url, '_blank', 'noopener');
                };
                break;
            case 'modal':
                onTrigger = () => openModal(item);
                break;
            default: {
                const rhs = registry.registerRightHandSidebarComponent(() => <IframeFrame item={item}/>, item.title);
                this.registeredIds.push(rhs.id);
                onTrigger = () => {
                    store.dispatch(rhs.toggleRHSPlugin);
                };
                break;
            }
            }

            const icon = <TriggerIcon item={item}/>;
            const label = item.iconType === 'text' ? item.iconValue || item.title : <span>{icon}{' '}{item.title}</span>;
            if (item.placement === 'app_bar' && appBarEnabled) {
                this.registeredIds.push(registry.registerAppBarComponent(appBarIcon(item), onTrigger, item.title));
            } else if (item.placement === 'main_menu') {
                this.registeredIds.push(registry.registerMainMenuAction(label, onTrigger, icon));
            } else if (hasAppBarItems) {
                // Mattermost hides this plugin's header buttons when it registers an App Bar item.
                this.registeredIds.push(registry.registerChannelHeaderMenuAction(label, onTrigger));
            } else {
                this.registeredIds.push(registry.registerChannelHeaderButtonAction(icon, onTrigger, item.title, item.title));
            }
        }
    }
}

declare global {
    interface Window {
        publicPath?: string;
        registerPlugin(pluginId: string, plugin: IframeHubPlugin): void;
    }
}

window.registerPlugin(manifest.id, new IframeHubPlugin());
