/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StateEvent } from '../../../../types/matrix/room';
import { PermissionGroup } from '../../common-settings/permissions';

export const usePermissionGroups = (): PermissionGroup[] => {
  const { t } = useTranslation();
  const groups: PermissionGroup[] = useMemo(() => {
    const messagesGroup: PermissionGroup = {
      name: t('SpaceSettings.PermissionItems.manage'),
      items: [
        {
          location: {
            state: true,
            key: StateEvent.SpaceChild,
          },
          name: t('SpaceSettings.PermissionItems.manage_space_rooms'),
        },
        {
          location: {},
          name: t('SpaceSettings.PermissionItems.message_events'),
        },
      ],
    };

    const moderationGroup: PermissionGroup = {
      name: t('SpaceSettings.PermissionItems.moderation'),
      items: [
        {
          location: {
            action: true,
            key: 'invite',
          },
          name: t('SpaceSettings.PermissionItems.invite'),
        },
        {
          location: {
            action: true,
            key: 'kick',
          },
          name: t('SpaceSettings.PermissionItems.kick'),
        },
        {
          location: {
            action: true,
            key: 'ban',
          },
          name: t('SpaceSettings.PermissionItems.ban'),
        },
      ],
    };

    const roomOverviewGroup: PermissionGroup = {
      name: t('SpaceSettings.PermissionItems.space_overview'),
      items: [
        {
          location: {
            state: true,
            key: StateEvent.RoomAvatar,
          },
          name: t('SpaceSettings.PermissionItems.space_avatar'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomName,
          },
          name: t('SpaceSettings.PermissionItems.space_name'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomTopic,
          },
          name: t('SpaceSettings.PermissionItems.space_topic'),
        },
      ],
    };

    const roomSettingsGroup: PermissionGroup = {
      name: t('SpaceSettings.PermissionItems.settings'),
      items: [
        {
          location: {
            state: true,
            key: StateEvent.RoomJoinRules,
          },
          name: t('SpaceSettings.PermissionItems.change_space_access'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomCanonicalAlias,
          },
          name: t('SpaceSettings.PermissionItems.publish_address'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomPowerLevels,
          },
          name: t('SpaceSettings.PermissionItems.change_all_permission'),
        },
        {
          location: {
            state: true,
            key: StateEvent.PowerLevelTags,
          },
          name: t('SpaceSettings.PermissionItems.edit_power_levels'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomTombstone,
          },
          name: t('SpaceSettings.PermissionItems.upgrade_space'),
        },
        {
          location: {
            state: true,
          },
          name: t('SpaceSettings.PermissionItems.other_settings'),
        },
      ],
    };

    const otherSettingsGroup: PermissionGroup = {
      name: t('SpaceSettings.PermissionItems.other'),
      items: [
        {
          location: {
            state: true,
            key: StateEvent.PoniesRoomEmotes,
          },
          name: t('SpaceSettings.PermissionItems.manage_emojis_stickers'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomServerAcl,
          },
          name: t('SpaceSettings.PermissionItems.change_server_acls'),
        },
      ],
    };

    return [
      messagesGroup,
      moderationGroup,
      roomOverviewGroup,
      roomSettingsGroup,
      otherSettingsGroup,
    ];
  }, [t]);

  return groups;
};
