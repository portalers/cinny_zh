/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { MouseEventHandler, ReactNode, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import {
  Box,
  Chip,
  color,
  config,
  Icons,
  MainColor,
  Modal,
  Overlay,
  OverlayBackdrop,
  OverlayCenter,
  Text,
} from 'folds';
import type { ClientEventWithoutRoomId } from 'neurone/lib/api/types';
import { ObjectReader } from 'neurone/lib/utils';
import FocusTrap from 'focus-trap-react';
import { rContent, rRelatesTo, rUnsigned } from '../../../../client/reader';
import { useRoomMembersAPI } from '../../../hooks/useRoomMembers';
import { getPowerLevelTag, usePowerLevelTagsContext } from '../../../hooks/usePowerLevelTags';
import { ActivityMessage } from './ActivityMessage';
import { Username, UsernameBold } from '../../../components/message';
import { Code } from '../../../styles/CustomHtml.css';
import { ImageViewer } from '../../../components/image-viewer';
import { mxcToHttp } from '../../../../client/mxcToHttp';
import { useClient } from '../../../hooks/useClient';
import { useMediaAuthentication } from '../../../hooks/useMediaAuthentication';
import { stopPropagation } from '../../../utils/keyboard';
import { CutoutCard } from '../../../components/cutout-card';
import { useGetRoomName } from '../../../hooks/storage/useGetRoomName';
import { useRoomHeroes } from '../../../hooks/storage/useRoomHeros';
import { useOpenUserRoomProfile } from '../../../state/hooks/userRoomProfile';
import { useRoom } from '../../../hooks/useRoom';
import { useSpaceOptionally } from '../../../hooks/useSpace';

function MxcViewer({ mxc, onClose }: { mxc: string; onClose: () => void }) {
  const { t } = useTranslation();
  const ct = useClient();
  const useAuthentication = useMediaAuthentication();

  return (
    <Overlay open backdrop={<OverlayBackdrop />}>
      <OverlayCenter>
        <FocusTrap
          focusTrapOptions={{
            initialFocus: false,
            onDeactivate: () => onClose(),
            clickOutsideDeactivates: true,
            escapeDeactivates: stopPropagation,
          }}
        >
          <Modal size="500" onContextMenu={(evt: any) => evt.stopPropagation()}>
            <ImageViewer
              src={mxcToHttp(ct.session.baseUrl, mxc, useAuthentication).url()}
              alt={t('CommonSettings.Events.room_avatar')}
              requestClose={onClose}
            />
          </Modal>
        </FocusTrap>
      </OverlayCenter>
    </Overlay>
  );
}

type EventProps = {
  event: ClientEventWithoutRoomId;
  getUsernameColor: (userId: string) => string | undefined;
};

export function RoomCreate({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Plus}
      text={t('CommonSettings.Events.created_room')}
    />
  );
}

export function RoomNameChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const name = ObjectReader.string(event.content, 'name');
  const prevName = ObjectReader.string(rUnsigned.prevContent(event), 'name');

  let text: ReactNode = t('CommonSettings.Events.roomname_removed');
  if (name) {
    text = prevName ? (
      <Trans
        i18nKey="CommonSettings.Events.roomname_changed"
        values={{ prevName, name }}
        components={{ b: <b /> }}
      />
    ) : (
      <Trans
        i18nKey="CommonSettings.Events.roomname_set_to"
        values={{ name }}
        components={{ b: <b /> }}
      />
    );
  }

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Pencil}
      text={text}
    />
  );
}

export function RoomTopicChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const topic = ObjectReader.string(event.content, 'topic');
  const prevTopic = ObjectReader.string(rUnsigned.prevContent(event), 'topic');

  let text: ReactNode = t('CommonSettings.Events.topic_removed');
  if (topic) {
    text = prevTopic ? (
      <Trans
        i18nKey="CommonSettings.Events.topic_changed"
        values={{ prevTopic, topic }}
        components={{ b: <b /> }}
      />
    ) : (
      <Trans
        i18nKey="CommonSettings.Events.topic_set_to"
        values={{ topic }}
        components={{ b: <b /> }}
      />
    );
  }

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Pencil}
      text={text}
    />
  );
}

export function RoomAvatarChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const [viewerMxc, setViewer] = useState<string>();

  const avatarMxc = ObjectReader.string(event.content, 'url');
  const prevAvatarMxc = ObjectReader.string(rUnsigned.prevContent(event), 'url');

  let text: ReactNode = t('CommonSettings.Events.avatar_removed');
  if (avatarMxc) {
    text = prevAvatarMxc
      ? t('CommonSettings.Events.avatar_changed')
      : t('CommonSettings.Events.avatar_set');
  }

  return (
    <>
      <ActivityMessage
        event={event}
        getUsernameColor={getUsernameColor}
        variant="Primary"
        iconSrc={Icons.Photo}
        text={
          <>
            {text}{' '}
            {avatarMxc && (
              <Chip variant="Primary" fill="None" radii="Pill" onClick={() => setViewer(avatarMxc)}>
                <Text as="span" size="L400">
                  {t('CommonSettings.Events.view')}
                </Text>
              </Chip>
            )}
            {prevAvatarMxc && (
              <Chip
                variant="Primary"
                fill="None"
                radii="Pill"
                onClick={() => setViewer(prevAvatarMxc)}
              >
                <Text as="span" size="L400">
                  {t('CommonSettings.Events.old')}
                </Text>
              </Chip>
            )}
          </>
        }
      />
      {viewerMxc && <MxcViewer mxc={viewerMxc} onClose={() => setViewer(undefined)} />}
    </>
  );
}

export function CanonicalAliasChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const prev = rUnsigned.prevContent(event);
  const alias = ObjectReader.string(event.content, 'alias');
  const prevAlias = ObjectReader.string(prev, 'alias');
  const alt =
    ObjectReader.array(event.content, 'alt_aliases')?.filter((i) => typeof i === 'string') ?? [];
  const prevAlt =
    ObjectReader.array(prev, 'alt_aliases')?.filter((i) => typeof i === 'string') ?? [];
  const added = alt.filter((a) => !prevAlt.includes(a));
  const removed = prevAlt.filter((a) => !alt.includes(a));

  let text: ReactNode;
  if (alias !== prevAlias) {
    text = alias ? (
      <Trans
        i18nKey="CommonSettings.Events.alias_set_main"
        values={{ alias }}
        components={{ b: <b /> }}
      />
    ) : (
      t('CommonSettings.Events.alias_removed_main')
    );
  } else if (added.length) {
    text = (
      <Trans
        i18nKey="CommonSettings.Events.alias_added_alt"
        values={{ address: added.join(', ') }}
        components={{ b: <b /> }}
      />
    );
  } else if (removed.length) {
    text = (
      <Trans
        i18nKey="CommonSettings.Events.alias_removed_alt"
        values={{ address: removed.join(', ') }}
        components={{ b: <b /> }}
      />
    );
  } else {
    text = t('CommonSettings.Events.alias_updated');
  }

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Link}
      text={text}
    />
  );
}

const JOIN_RULE_KEYS: Record<string, string> = {
  public: 'CommonSettings.Events.rule_public',
  invite: 'CommonSettings.Events.rule_invite',
  knock: 'CommonSettings.Events.rule_knock',
  restricted: 'CommonSettings.Events.rule_restricted',
  knock_restricted: 'CommonSettings.Events.rule_knock_restricted',
  private: 'CommonSettings.Events.rule_invite',
};

export function JoinRulesChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const rule = ObjectReader.string(event.content, 'join_rule') ?? 'unknown';

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={rule === 'public' ? Icons.Globe : Icons.Lock}
      text={
        <Trans
          i18nKey="CommonSettings.Events.join_rule_changed"
          values={{ rule: JOIN_RULE_KEYS[rule] ? t(JOIN_RULE_KEYS[rule]) : rule }}
          components={{ b: <b /> }}
        />
      }
    />
  );
}

const HISTORY_KEYS: Record<string, string> = {
  invited: 'CommonSettings.Events.hist_invited',
  joined: 'CommonSettings.Events.hist_joined',
  shared: 'CommonSettings.Events.hist_shared',
  world_readable: 'CommonSettings.Events.hist_world_readable',
};

export function HistoryVisibilityChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const v = ObjectReader.string(event.content, 'history_visibility') ?? 'unknown';

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Message}
      text={
        <Trans
          i18nKey="CommonSettings.Events.history_changed"
          values={{ visibility: HISTORY_KEYS[v] ? t(HISTORY_KEYS[v]) : v }}
          components={{ b: <b /> }}
        />
      }
    />
  );
}

export function GuestAccessChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.HashGlobe}
      text={
        ObjectReader.string(event.content, 'guest_access') === 'can_join'
          ? t('CommonSettings.Events.guests_allowed')
          : t('CommonSettings.Events.guests_blocked')
      }
    />
  );
}

export function EncryptionEnabled({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Warning"
      iconSrc={Icons.Shield}
      text={t('CommonSettings.Events.e2e_enabled')}
    />
  );
}

export function PinnedEventsChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const prevContent = rUnsigned.prevContent(event);
  const prev =
    ObjectReader.array(prevContent, 'pinned')?.filter((i) => typeof i === 'string') ?? [];
  const now =
    ObjectReader.array(event.content, 'pinned')?.filter((i) => typeof i === 'string') ?? [];
  const added = now.filter((id) => !prev.includes(id)).length;
  const removed = prev.filter((id) => !now.includes(id)).length;

  let text = t('CommonSettings.Events.pinned_updated');
  if (added && !removed) text = t('CommonSettings.Events.pinned_count', { count: added });
  else if (removed && !added)
    text = t('CommonSettings.Events.unpinned_count', { count: removed });

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Pin}
      text={text}
    />
  );
}

export function ServerAclChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const { content } = event;
  const prevContent = rUnsigned.prevContent(event);

  const allowIP = ObjectReader.boolean(content, 'allow_ip_literals');
  const prevAllowIP = ObjectReader.boolean(prevContent, 'allow_ip_literals');

  const allow = ObjectReader.array(content, 'allow')?.filter((i) => typeof i === 'string') ?? [];
  const deny = ObjectReader.array(content, 'deny')?.filter((i) => typeof i === 'string') ?? [];
  const prevAllow =
    ObjectReader.array(prevContent, 'allow')?.filter((i) => typeof i === 'string') ?? [];
  const prevDeny =
    ObjectReader.array(prevContent, 'deny')?.filter((i) => typeof i === 'string') ?? [];

  const addedAllow = allow.filter((i) => !prevAllow.includes(i));
  const removedAllow = prevAllow.filter((i) => !allow.includes(i));

  const addedDeny = deny.filter((i) => !prevDeny.includes(i));
  const removedDeny = prevDeny.filter((i) => !deny.includes(i));

  const hasAllowIPChange = allowIP !== prevAllowIP;

  const hasChanges =
    hasAllowIPChange ||
    addedAllow.length > 0 ||
    removedAllow.length > 0 ||
    addedDeny.length > 0 ||
    removedDeny.length > 0;

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Warning"
      iconSrc={Icons.Server}
      text={t('CommonSettings.Events.acl_changed')}
    >
      <CutoutCard variant="SurfaceVariant" style={{ padding: config.space.S200 }}>
        {!hasChanges ? (
          <Text size="T200">{t('CommonSettings.Events.acl_no_changes')}</Text>
        ) : (
          <>
            {hasAllowIPChange && (
              <>
                <Text size="L400">{t('CommonSettings.Events.ip_literals')}</Text>
                <Text size="T200">
                  {allowIP
                    ? t('CommonSettings.Events.enabled')
                    : t('CommonSettings.Events.disabled')}
                </Text>
              </>
            )}

            {(addedAllow.length > 0 || removedAllow.length > 0) && (
              <>
                <Text size="L400">{t('CommonSettings.Events.allowed_addresses')}</Text>
                {addedAllow.map((item) => (
                  <Text style={{ color: color.Success.Main }} size="T200" key={`allow-add-${item}`}>
                    + {item}
                  </Text>
                ))}
                {removedAllow.map((item) => (
                  <Text
                    style={{ color: color.Critical.Main }}
                    size="T200"
                    key={`allow-remove-${item}`}
                  >
                    − {item}
                  </Text>
                ))}
              </>
            )}

            {(addedDeny.length > 0 || removedDeny.length > 0) && (
              <>
                <Text size="L400">{t('CommonSettings.Events.denied_addresses')}</Text>
                {addedDeny.map((item) => (
                  <Text style={{ color: color.Success.Main }} size="T200" key={`deny-add-${item}`}>
                    + {item}
                  </Text>
                ))}
                {removedDeny.map((item) => (
                  <Text
                    style={{ color: color.Critical.Main }}
                    size="T200"
                    key={`deny-remove-${item}`}
                  >
                    − {item}
                  </Text>
                ))}
              </>
            )}
          </>
        )}
      </CutoutCard>
    </ActivityMessage>
  );
}

export function RoomTombstone({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const body = ObjectReader.string(event.content, 'body');
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Critical"
      iconSrc={Icons.Prohibited}
      text={
        body
          ? t('CommonSettings.Events.tombstone_body', { body })
          : t('CommonSettings.Events.tombstone')
      }
    />
  );
}

export function SpaceChildChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const removed = Object.keys(event.content).length === 0;

  const stateKey = 'state_key' in event ? event.state_key : undefined;

  const getRoomHeroes = useRoomHeroes();
  const getRoomName = useGetRoomName(getRoomHeroes);

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Hash}
      text={
        <Trans
          i18nKey={
            removed
              ? 'CommonSettings.Events.space_child_removed'
              : 'CommonSettings.Events.space_child_added'
          }
          values={{ room: stateKey ? getRoomName(stateKey) : (stateKey ?? '') }}
          components={{ b: <b /> }}
        />
      }
    />
  );
}

export function SpaceParentChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const removed = Object.keys(event.content).length === 0;
  const stateKey = 'state_key' in event ? event.state_key : undefined;

  const getRoomHeroes = useRoomHeroes();
  const getRoomName = useGetRoomName(getRoomHeroes);

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Space}
      text={
        <Trans
          i18nKey={
            removed
              ? 'CommonSettings.Events.space_parent_unlinked'
              : 'CommonSettings.Events.space_parent_linked'
          }
          values={{ space: stateKey ? getRoomName(stateKey) : (stateKey ?? '') }}
          components={{ b: <b /> }}
        />
      }
    />
  );
}

export function RoomRedaction({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const reason = ObjectReader.string(event.content, 'reason');
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Critical"
      iconSrc={Icons.Delete}
      text={
        reason
          ? t('CommonSettings.Events.redacted_reason', { reason })
          : t('CommonSettings.Events.redacted')
      }
    />
  );
}

function ProfileChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const [viewerMxc, setViewer] = useState<string>();

  const prev = rUnsigned.prevContent(event);

  const prevName = ObjectReader.string(prev, 'displayname');
  const name = ObjectReader.string(event.content, 'displayname');

  const prevAvatar = ObjectReader.string(prev, 'avatar_url');
  const avatar = ObjectReader.string(event.content, 'avatar_url');

  const nameChange = name !== prevName;
  const avatarChange = avatar !== prevAvatar;

  let avatarText: ReactNode = t('CommonSettings.Events.pic_changed');
  if (avatarChange) {
    if (!avatar) avatarText = t('CommonSettings.Events.pic_removed');
    else
      avatarText = (
        <>
          {!prevAvatar
            ? t('CommonSettings.Events.pic_set')
            : t('CommonSettings.Events.pic_changed')}{' '}
          {avatar && (
            <Chip variant="Primary" fill="None" radii="Pill" onClick={() => setViewer(avatar)}>
              <Text as="span" size="L400">
                {t('CommonSettings.Events.view')}
              </Text>
            </Chip>
          )}
        </>
      );
  }

  let text: ReactNode = t('CommonSettings.Events.profile_changed');
  if (nameChange) {
    if (!name) text = t('CommonSettings.Events.displayname_removed');
    else if (!prevName)
      text = (
        <Trans
          i18nKey="CommonSettings.Events.displayname_set_to"
          values={{ name }}
          components={{ b: <b /> }}
        />
      );
    else
      text = (
        <Trans
          i18nKey="CommonSettings.Events.displayname_changed"
          values={{ prevName, name }}
          components={{ b: <b /> }}
        />
      );
  }

  let iconSrc = Icons.User;
  if (nameChange) iconSrc = Icons.Mention;
  if (avatarChange) iconSrc = Icons.Photo;
  if (nameChange && avatarChange) iconSrc = Icons.User;

  return (
    <>
      <ActivityMessage
        event={event}
        getUsernameColor={getUsernameColor}
        variant="Primary"
        iconSrc={iconSrc}
        text={
          <>
            {!nameChange && !avatarChange && t('CommonSettings.Events.profile_unchanged')}
            {nameChange ? text : undefined}
            {nameChange && avatarChange ? t('CommonSettings.Events.and_sep') : undefined}
            {avatarChange ? avatarText : undefined}
          </>
        }
      />
      {viewerMxc && <MxcViewer mxc={viewerMxc} onClose={() => setViewer(undefined)} />}
    </>
  );
}

export function RoomMemberChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const membersAPI = useRoomMembersAPI();
  const stateKey = 'state_key' in event ? event.state_key : undefined;

  const target = stateKey ?? event.sender;
  const self = event.sender === target;

  const membership = ObjectReader.string(event.content, 'membership');
  const reason = ObjectReader.string(event.content, 'reason');
  const prev = rUnsigned.prevContent(event);
  const prevMembership = ObjectReader.string(prev, 'membership');

  let iconSrc = Icons.ArrowRight;
  let variant: MainColor = 'Success';
  let text: ReactNode = null;

  const roomId = useRoom();
  const spaceId = useSpaceOptionally();
  const openProfile = useOpenUserRoomProfile();

  const handleUsernameClick: MouseEventHandler<HTMLButtonElement> = (e) => {
    const cords = e.currentTarget.getBoundingClientRect();
    const userId = e.currentTarget.getAttribute('data-user-id');
    if (!userId) return;
    openProfile(roomId, spaceId, userId, cords);
  };

  const getTarget = (tUserId: string) => (
    <Username
      as="button"
      data-user-id={tUserId}
      onClick={handleUsernameClick}
      style={{ color: getUsernameColor(tUserId) }}
    >
      <UsernameBold>{membersAPI.getName(tUserId)}</UsernameBold>
    </Username>
  );

  if (membership === 'join' && prevMembership === 'join') {
    return <ProfileChange event={event} getUsernameColor={getUsernameColor} />;
  }

  const targetTrans = (i18nKey: string) => (
    <Trans
      i18nKey={`CommonSettings.Events.${i18nKey}`}
      components={{ user: getTarget(target) }}
    />
  );

  if (membership === 'join') {
    if (prevMembership === 'invite') {
      text = t('CommonSettings.Events.accepted_invite');
    } else {
      text = t('CommonSettings.Events.joined_room');
    }
  } else if (membership === 'invite') {
    iconSrc = Icons.Mail;
    text = targetTrans('invited_user');
  } else if (membership === 'knock') {
    iconSrc = Icons.MailPlus;
    text = t('CommonSettings.Events.knocked_room');
  } else if (membership === 'ban') {
    iconSrc = Icons.NoEntry;
    variant = 'Critical';
    text = targetTrans('banned_user');
  } else if (membership === 'leave') {
    iconSrc = Icons.ArrowLeft;
    variant = 'Warning';
    if (self) {
      variant = 'Secondary';
      if (prevMembership === 'invite') text = t('CommonSettings.Events.rejected_invite');
      else if (prevMembership === 'knock') text = t('CommonSettings.Events.withdrew_request');
      else text = t('CommonSettings.Events.left_room');
    } else if (prevMembership === 'ban') {
      text = targetTrans('unbanned_user');
    } else if (prevMembership === 'invite') {
      text = targetTrans('revoked_invitation');
    } else if (prevMembership === 'knock') {
      text = targetTrans('declined_join_request');
    } else {
      text = targetTrans('kicked_user');
    }
  }

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant={variant}
      iconSrc={iconSrc}
      text={
        <>
          {text}
          {reason ? t('CommonSettings.Events.reason_suffix', { reason }) : ''}
        </>
      }
    />
  );
}

const POWER_LEVEL_ACTIONS: Record<string, string> = {
  users_default: 'CommonSettings.Events.pl_users_default',
  events_default: 'CommonSettings.Events.pl_events_default',
  state_default: 'CommonSettings.Events.pl_state_default',
  ban: 'CommonSettings.Events.pl_ban',
  kick: 'CommonSettings.Events.pl_kick',
  redact: 'CommonSettings.Events.pl_redact',
  invite: 'CommonSettings.Events.pl_invite',
};

export function PowerLevelsChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const membersAPI = useRoomMembersAPI();
  const prev = rUnsigned.prevContent(event);

  const powerLevelTags = usePowerLevelTagsContext();

  const { content } = event;

  const roomId = useRoom();
  const spaceId = useSpaceOptionally();
  const openProfile = useOpenUserRoomProfile();

  const handleUsernameClick: MouseEventHandler<HTMLButtonElement> = (e) => {
    const cords = e.currentTarget.getBoundingClientRect();
    const userId = e.currentTarget.getAttribute('data-user-id');
    if (!userId) return;
    openProfile(roomId, spaceId, userId, cords);
  };

  const getTarget = (tUserId: string) => (
    <Username
      as="button"
      data-user-id={tUserId}
      onClick={handleUsernameClick}
      style={{ color: getUsernameColor(tUserId) }}
    >
      <UsernameBold>{membersAPI.getName(tUserId)}</UsernameBold>
    </Username>
  );

  if (!prev) {
    return (
      <ActivityMessage
        event={event}
        getUsernameColor={getUsernameColor}
        variant="Secondary"
        iconSrc={Icons.Lock}
        text={t('CommonSettings.Events.set_power_levels')}
      />
    );
  }

  const getLevelName = (level: number) => getPowerLevelTag(powerLevelTags, level).name;

  const actionChanges: ReactNode[] = [];

  Object.entries(POWER_LEVEL_ACTIONS).forEach(([key, label]) => {
    const from = ObjectReader.number(prev, key);
    const to = ObjectReader.number(content, key);

    if (from === to) return;

    actionChanges.push(
      <Text size="T200" key={key}>
        {t(label)}: {from ?? 0} {t('CommonSettings.Events.pl_to')} {to ?? 0}
      </Text>
    );
  });

  // Event-specific power levels
  const prevEvents = (ObjectReader.object(prev, 'events') ?? {}) as Record<string, unknown>;
  const newEvents = (ObjectReader.object(content, 'events') ?? {}) as Record<string, unknown>;

  const eventChanges: ReactNode[] = [];

  new Set([...Object.keys(prevEvents), ...Object.keys(newEvents)]).forEach((type) => {
    if (prevEvents[type] === newEvents[type]) return;

    eventChanges.push(
      <Text size="T200" key={type}>
        <code>{type}</code>: {String(prevEvents[type] ?? t('CommonSettings.Events.pl_default'))}{' '}
        {t('CommonSettings.Events.pl_to')}{' '}
        {String(newEvents[type] ?? t('CommonSettings.Events.pl_default'))}
      </Text>
    );
  });

  // Per-user power levels
  const prevUsers = (ObjectReader.object(prev, 'users') ?? {}) as Record<string, unknown>;
  const newUsers = (ObjectReader.object(content, 'users') ?? {}) as Record<string, unknown>;

  const prevDefault = ObjectReader.number(prev, 'users_default');
  const newDefault = ObjectReader.number(content, 'users_default');

  const memberChanges: ReactNode[] = [];

  new Set([...Object.keys(prevUsers), ...Object.keys(newUsers)]).forEach((userId) => {
    if (prevUsers[userId] === newUsers[userId]) return;

    const from = typeof prevUsers[userId] === 'number' ? prevUsers[userId] : undefined;
    const to = typeof newUsers[userId] === 'number' ? newUsers[userId] : undefined;

    memberChanges.push(
      <Text size="T200" key={userId}>
        {getTarget(userId)}: {getLevelName(from ?? prevDefault ?? 0)} to{' '}
        {getLevelName(to ?? newDefault ?? 0)}
      </Text>
    );
  });

  const hasChanges =
    actionChanges.length > 0 || eventChanges.length > 0 || memberChanges.length > 0;

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Lock}
      text={t('CommonSettings.Events.power_levels_changed')}
    >
      <CutoutCard variant="SurfaceVariant" style={{ padding: config.space.S200 }}>
        <Box direction="Column" gap="300">
          {!hasChanges ? (
            <Text size="T200">{t('CommonSettings.Events.no_permission_changes')}</Text>
          ) : (
            <>
              {actionChanges.length > 0 && (
                <Box direction="Column" gap="100">
                  <Text size="L400">{t('CommonSettings.Events.section_actions')}</Text>
                  {actionChanges}
                </Box>
              )}

              {eventChanges.length > 0 && (
                <Box direction="Column" gap="100">
                  <Text size="L400">{t('CommonSettings.Events.section_events')}</Text>
                  {eventChanges}
                </Box>
              )}

              {memberChanges.length > 0 && (
                <Box direction="Column" gap="100">
                  <Text size="L400">{t('CommonSettings.Events.section_members')}</Text>
                  {memberChanges}
                </Box>
              )}
            </>
          )}
        </Box>
      </CutoutCard>
    </ActivityMessage>
  );
}

export function ReactionEvent({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const reaction = rRelatesTo.key(rContent.relatesTo(event.content));

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Smile}
      text={t('CommonSettings.Events.reacted_with', { reaction })}
    />
  );
}

export function UnknownEvent({ event, getUsernameColor }: EventProps) {
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Code}
      text={
        <Trans
          i18nKey="CommonSettings.Events.sent_event"
          values={{ type: event.type }}
          components={{ code: <code className={Code} /> }}
        />
      }
    />
  );
}
