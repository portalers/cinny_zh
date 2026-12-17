/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageEvent, StateEvent } from '../../../../types/matrix/room';
import { PermissionGroup, PermissionItem } from '../../common-settings/permissions';

export const usePermissionGroups = (encryptedRoom: boolean): PermissionGroup[] => {
  const { t } = useTranslation();
  const groups: PermissionGroup[] = useMemo(() => {
    const messages: PermissionItem[] = [
      {
        location: {
          key: MessageEvent.RoomMessage,
        },
        name: t('RoomSettings.PermissionItems.send_messages'),
      },
    ];

    if (encryptedRoom) {
      messages.push({
        location: {
          key: MessageEvent.RoomMessageEncrypted,
        },
        name: t('RoomSettings.PermissionItems.send_encrypted_messages'),
      });
    }

    const messagesGroup: PermissionGroup = {
      name: t('RoomSettings.PermissionItems.messages'),
      items: [
        ...messages,
        {
          location: {
            key: MessageEvent.Sticker,
          },
          name: t('RoomSettings.PermissionItems.send_stickers'),
        },
        {
          location: {
            key: MessageEvent.Reaction,
          },
          name: t('RoomSettings.PermissionItems.send_reactions'),
        },
        {
          location: {
            notification: true,
            key: 'room',
          },
          name: t('RoomSettings.PermissionItems.ping_room'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomPinnedEvents,
          },
          name: t('RoomSettings.PermissionItems.pin_messages'),
        },
        {
          location: {},
          name: t('RoomSettings.PermissionItems.other_message_events'),
        },
      ],
    };

    const callSettingsGroup: PermissionGroup = {
      name: t('RoomSettings.PermissionItems.calls'),
      items: [
        {
          location: {
            state: true,
            key: StateEvent.GroupCallMemberPrefix,
          },
          name: t('RoomSettings.PermissionItems.start_or_join_call'),
        },
      ],
    };

    const moderationGroup: PermissionGroup = {
      name: t('RoomSettings.PermissionItems.moderation'),
      items: [
        {
          location: {
            action: true,
            key: 'invite',
          },
          name: t('RoomSettings.PermissionItems.invite'),
        },
        {
          location: {
            action: true,
            key: 'kick',
          },
          name: t('RoomSettings.PermissionItems.kick'),
        },
        {
          location: {
            action: true,
            key: 'ban',
          },
          name: t('RoomSettings.PermissionItems.ban'),
        },
        {
          location: {
            action: true,
            key: 'redact',
          },
          name: t('RoomSettings.PermissionItems.delete_others_messages'),
        },
        {
          location: {
            key: MessageEvent.RoomRedaction,
          },
          name: t('RoomSettings.PermissionItems.delete_self_messages'),
        },
      ],
    };

    const roomOverviewGroup: PermissionGroup = {
      name: t('RoomSettings.PermissionItems.room_overview'),
      items: [
        {
          location: {
            state: true,
            key: StateEvent.RoomAvatar,
          },
          name: t('RoomSettings.PermissionItems.room_avatar'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomName,
          },
          name: t('RoomSettings.PermissionItems.room_name'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomTopic,
          },
          name: t('RoomSettings.PermissionItems.room_topic'),
        },
      ],
    };

    const roomSettingsGroup: PermissionGroup = {
      name: t('RoomSettings.PermissionItems.settings'),
      items: [
        {
          location: {
            state: true,
            key: StateEvent.RoomJoinRules,
          },
          name: t('RoomSettings.PermissionItems.change_room_access'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomCanonicalAlias,
          },
          name: t('RoomSettings.PermissionItems.publish_address'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomPowerLevels,
          },
          name: t('RoomSettings.PermissionItems.change_all_permission'),
        },
        {
          location: {
            state: true,
            key: StateEvent.PowerLevelTags,
          },
          name: t('RoomSettings.PermissionItems.edit_power_levels'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomEncryption,
          },
          name: t('RoomSettings.PermissionItems.enable_encryption'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomHistoryVisibility,
          },
          name: t('RoomSettings.PermissionItems.history_visibility'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomTombstone,
          },
          name: t('RoomSettings.PermissionItems.upgrade_room'),
        },
        {
          location: {
            state: true,
          },
          name: t('RoomSettings.PermissionItems.other_settings'),
        },
      ],
    };

    const otherSettingsGroup: PermissionGroup = {
      name: t('RoomSettings.PermissionItems.other'),
      items: [
        {
          location: {
            state: true,
            key: StateEvent.PoniesRoomEmotes,
          },
          name: t('RoomSettings.PermissionItems.manage_emojis_stickers'),
        },
        {
          location: {
            state: true,
            key: StateEvent.RoomServerAcl,
          },
          name: t('RoomSettings.PermissionItems.change_server_acls'),
        },
        {
          location: {
            state: true,
            key: 'im.vector.modular.widgets',
          },
          name: t('RoomSettings.PermissionItems.modify_widgets'),
        },
      ],
    };

    return [
      messagesGroup,
      callSettingsGroup,
      moderationGroup,
      roomOverviewGroup,
      roomSettingsGroup,
      otherSettingsGroup,
    ];
  }, [encryptedRoom, t]);

  return groups;
};
