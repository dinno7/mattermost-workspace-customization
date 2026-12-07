// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';

export interface IframeItem {
    id: string;
    enabled?: boolean;
    title: string;
    url: string;
    iconType: 'fa' | 'image' | 'text';
    iconValue: string;
    placement: 'channel_header' | 'app_bar' | 'main_menu';
    displayMode: 'rhs' | 'modal' | 'current_tab' | 'new_tab';
}

interface Props {
    id: string;
    value?: IframeItem[] | null;
    disabled: boolean;
    onChange: (id: string, value: IframeItem[]) => void;
}

export const AdminSettings: React.FC<Props> = ({
    id,
    value,
    disabled,
    onChange,
}) => {
    const items = Array.isArray(value) ? value : [];
    const commit = (next: IframeItem[]) => onChange(id, next);

    const addItem = () => {
        commit([
            ...items,
            {
                id: Array.from(window.crypto.getRandomValues(new Uint32Array(2))).join('-'),
                enabled: true,
                title: 'New App',
                url: '',
                iconType: 'fa',
                iconValue: 'icon-web',
                placement: 'channel_header',
                displayMode: 'rhs',
            },
        ]);
    };

    const updateItem = (idx: number, patch: Partial<IframeItem>) => {
        const next = items.map((item, i) =>
            (i === idx ? {...item, ...patch} : item),
        );
        commit(next);
    };

    const removeItem = (idx: number) => {
        commit(items.filter((_, i) => i !== idx));
    };

    return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
            {items.map((item, idx) => (
                <div
                    key={item.id}
                    style={{
                        border: '1px solid rgba(63,67,80,0.16)',
                        borderRadius: '4px',
                        padding: '12px',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '8px',
                    }}
                >
                    <label style={{gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '8px'}}>
                        <input
                            type='checkbox'
                            aria-label={item.title ? `Enabled for ${item.title}` : 'Enabled'}
                            checked={item.enabled !== false}
                            disabled={disabled}
                            onChange={(e) => updateItem(idx, {enabled: e.target.checked})}
                        />
                        {'Enabled'}
                    </label>
                    <input
                        className='form-control'
                        aria-label='Title'
                        placeholder='Title (e.g. Daily Reports)'
                        value={item.title}
                        disabled={disabled}
                        onChange={(e) => updateItem(idx, {title: e.target.value})}
                    />
                    <input
                        className='form-control'
                        aria-label='App URL'
                        placeholder='https://internal.company.com'
                        value={item.url}
                        disabled={disabled}
                        onChange={(e) => updateItem(idx, {url: e.target.value})}
                    />
                    <select
                        className='form-control'
                        aria-label='Launcher placement'
                        value={item.placement}
                        disabled={disabled}
                        onChange={(e) =>
                            updateItem(idx, {
                                placement: e.target.value as IframeItem['placement'],
                            })
                        }
                    >
                        <option value='channel_header'>{'Channel Header'}</option>
                        <option value='app_bar'>{'App Bar (Channel Header if disabled)'}</option>
                        <option value='main_menu'>{'Team Menu (Left Sidebar)'}</option>
                    </select>

                    <select
                        className='form-control'
                        aria-label='Launcher appearance'
                        value={item.iconType}
                        disabled={disabled}
                        onChange={(e) =>
                            updateItem(idx, {
                                iconType: e.target.value as IframeItem['iconType'],
                            })
                        }
                    >
                        <option value='fa'>{'Mattermost Icon Class'}</option>
                        <option value='image'>{'Image / SVG URL'}</option>
                        <option value='text'>{'Text Label'}</option>
                    </select>
                    <input
                        className='form-control'
                        aria-label='Launcher icon or text'
                        placeholder='icon-web | https://…/icon.svg | Text'
                        value={item.iconValue}
                        disabled={disabled}
                        onChange={(e) => updateItem(idx, {iconValue: e.target.value})}
                    />
                    <div style={{display: 'flex', gap: '8px'}}>
                        <select
                            className='form-control'
                            aria-label='Open in'
                            value={item.displayMode}
                            disabled={disabled}
                            onChange={(e) =>
                                updateItem(idx, {
                                    displayMode: e.target.value as IframeItem['displayMode'],
                                })
                            }
                        >
                            <option value='rhs'>{'Right-Hand Sidebar'}</option>
                            <option value='modal'>{'Modal Overlay'}</option>
                            <option value='current_tab'>{'Current Browser Tab'}</option>
                            <option value='new_tab'>{'New Browser Tab'}</option>
                        </select>
                        <button
                            type='button'
                            className='btn btn-danger'
                            disabled={disabled}
                            onClick={() => removeItem(idx)}
                        >
                            {'Remove'}
                        </button>
                    </div>
                </div>
            ))}

            <div>
                <button
                    type='button'
                    className='btn btn-primary'
                    disabled={disabled}
                    onClick={addItem}
                >
                    {'+ Add App'}
                </button>
            </div>
        </div>
    );
};
