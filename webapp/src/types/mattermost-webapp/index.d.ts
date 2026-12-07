// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import type {ComponentType, ReactNode} from 'react';
import type {Action} from 'redux';

import type {AdminSettings} from '../../AdminSettings';

export interface PluginRegistry {
    registerAdminConsoleCustomSetting(key: string, component: typeof AdminSettings): void;
    registerRootComponent(component: ComponentType): string;
    registerWebSocketEventHandler(event: string, handler: () => void): void;
    unregisterWebSocketEventHandler(event: string): void;
    registerReconnectHandler(handler: () => void): void;
    unregisterReconnectHandler(): void;
    registerRightHandSidebarComponent(component: ComponentType, title: string): {id: string; toggleRHSPlugin: Action};
    registerAppBarComponent(iconUrl: string, action: () => void, tooltipText: string): string;
    registerMainMenuAction(text: ReactNode, action: () => void, mobileIcon: ReactNode): string;
    registerChannelHeaderMenuAction(text: ReactNode, action: () => void): string;
    registerChannelHeaderButtonAction(icon: ReactNode, action: () => void, dropdownText: string, tooltipText: string): string;
    unregisterComponent(id: string): void;
}
