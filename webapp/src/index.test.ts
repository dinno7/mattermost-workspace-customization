// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import type {Store} from 'redux';

import type {GlobalState} from '@mattermost/types/store';

import manifest from './manifest';
import type {PluginRegistry} from './types/mattermost-webapp';

test('registers saved apps and removes launchers deleted in System Console', async () => {
    const registerPlugin = jest.fn();
    const assign = jest.fn();
    const open = jest.fn();
    Object.defineProperty(globalThis, 'window', {
        value: {registerPlugin, publicPath: '/office/static/', location: {assign}, open},
    });

    const header = {placement: 'channel_header', displayMode: 'rhs', iconType: 'text', iconValue: 'Reports', title: 'Reports'};
    const appBar = {placement: 'app_bar', displayMode: 'modal', iconType: 'image', iconValue: 'https://wiki.example/icon.png', title: 'Wiki'};
    const teamMenu = {placement: 'main_menu', displayMode: 'current_tab', iconType: 'text', iconValue: 'Handbook', title: 'Handbook', url: 'https://handbook.example'};
    const newTab = {...appBar, displayMode: 'new_tab', url: 'https://wiki.example'};
    const fetch = jest.fn().
        mockResolvedValueOnce({ok: true, json: () => [header, appBar, teamMenu]}).
        mockResolvedValueOnce({ok: true, json: () => [newTab]}).
        mockResolvedValueOnce({ok: true, json: () => []});
    globalThis.fetch = fetch;

    const dispatch = jest.fn();
    const registry = {
        registerAdminConsoleCustomSetting: jest.fn(),
        registerRootComponent: jest.fn().mockReturnValue('modal'),
        registerWebSocketEventHandler: jest.fn(),
        unregisterWebSocketEventHandler: jest.fn(),
        registerReconnectHandler: jest.fn(),
        unregisterReconnectHandler: jest.fn(),
        registerRightHandSidebarComponent: jest.fn().mockReturnValue({id: 'rhs', toggleRHSPlugin: {type: 'toggle'}}),
        registerChannelHeaderButtonAction: jest.fn().mockReturnValue('header'),
        registerChannelHeaderMenuAction: jest.fn().mockReturnValue('channel-menu'),
        registerAppBarComponent: jest.fn().mockReturnValue('app-bar'),
        registerMainMenuAction: jest.fn().mockReturnValue('team-menu'),
        unregisterComponent: jest.fn(),
    };

    await import('./index');
    expect(registerPlugin).toHaveBeenCalledWith(manifest.id, expect.anything());
    const plugin: Parameters<Window['registerPlugin']>[1] = registerPlugin.mock.calls[0][1];
    const config = {DisableAppBar: 'false'};
    const getState = () => ({entities: {general: {config}}});
    plugin.initialize(registry as PluginRegistry, {dispatch, getState} as unknown as Store<GlobalState>);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(fetch).toHaveBeenCalledWith(`/office/plugins/${manifest.id}/api/v1/iframes`);
    expect(registry.registerAdminConsoleCustomSetting).toHaveBeenCalledWith('iframes', expect.any(Function));
    expect(registry.registerAppBarComponent).toHaveBeenCalledWith(appBar.iconValue, expect.any(Function), appBar.title);
    expect(registry.registerMainMenuAction).toHaveBeenCalledWith('Handbook', expect.any(Function), expect.anything());
    const [, openHandbook] = registry.registerMainMenuAction.mock.calls[0];
    expect(assign).not.toHaveBeenCalled();
    openHandbook();
    expect(assign).toHaveBeenCalledWith(teamMenu.url);
    const [, openReports] = registry.registerChannelHeaderMenuAction.mock.calls[0];
    openReports();
    expect(dispatch).toHaveBeenCalledWith({type: 'toggle'});

    const [event, refresh] = registry.registerWebSocketEventHandler.mock.calls[0];
    expect(event).toBe(`custom_${manifest.id}_config_updated`);
    config.DisableAppBar = 'true';
    refresh();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(registry.registerAppBarComponent).toHaveBeenCalledTimes(1);
    expect(registry.registerChannelHeaderButtonAction).toHaveBeenCalledWith(expect.anything(), expect.any(Function), 'Wiki', 'Wiki');
    const [, openWiki] = registry.registerChannelHeaderButtonAction.mock.calls[0];
    expect(open).not.toHaveBeenCalled();
    openWiki();
    expect(open).toHaveBeenCalledWith(newTab.url, '_blank', 'noopener');
    expect(registry.registerRightHandSidebarComponent).toHaveBeenCalledTimes(1);

    refresh();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(registry.unregisterComponent.mock.calls).toEqual([['rhs'], ['channel-menu'], ['app-bar'], ['team-menu'], ['header']]);
    plugin.uninitialize();
});
