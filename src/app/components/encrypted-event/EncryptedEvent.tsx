/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { ReactNode, useMemo } from 'react';
import { as, Box, color, config, Icon, Icons, Text } from 'folds';
import { useTranslation } from 'react-i18next';
import { MessageEventWithoutRoomId } from 'neurone/lib/api/types';
import {
  DecryptionManager,
  EventDecryptionIdle,
  EventDecryptionPending,
  EventDecryptionSuccess,
} from '../../../client/decryption';
import { useObservableValue } from '../../hooks/useObservableValue';

export const MessageDecryptionIdle = as<'div', { children?: never }>(({ ...props }, ref) => {
  const { t } = useTranslation();
  return (
    <Box as="span" alignItems="Center" gap="100" {...props} ref={ref}>
      <Icon size="50" src={Icons.ShieldLock} />
      <i>{t('EncryptedEvent.decrypt_to_view')}</i>
    </Box>
  );
});

export const MessageDecryptionPending = as<'div', { children?: never }>(({ ...props }, ref) => {
  const { t } = useTranslation();
  return (
    <Box as="span" alignItems="Center" gap="100" {...props} ref={ref}>
      <Icon size="50" src={Icons.Clock} />
      <i>{t('EncryptedEvent.pending')}</i>
    </Box>
  );
});

export const MessageDecryptionError = as<'div', { message: string; children?: never }>(
  ({ message, ...props }, ref) => (
    <Box
      as="span"
      alignItems="Center"
      gap="100"
      style={{ color: color.Critical.Main, opacity: config.opacity.P300 }}
      {...props}
      ref={ref}
    >
      <Icon size="50" src={Icons.Warning} />
      <i>{message}</i>
    </Box>
  )
);

type EncryptedMessageEventProps = {
  decryptionManager: DecryptionManager;
  roomId: string;
  event: MessageEventWithoutRoomId;
  size?: 'T300' | 'T200' | 'T400';
  truncate?: boolean;
  children: (decryptedEvent: MessageEventWithoutRoomId) => ReactNode;
};

export function EncryptedMessageEvent({
  decryptionManager,
  roomId,
  event,
  size = 'T400',
  truncate = false,
  children,
}: EncryptedMessageEventProps) {
  const { t } = useTranslation();
  // Memoize the result because it can return new EncryptedEvent
  // on every call if event content is missing sessionId.
  // It can cause infinite re-renders in pair with `decryption`
  const encryptedEvent = useMemo(
    () => decryptionManager.decryptableMessageEvent(roomId, event),
    [roomId, event, decryptionManager]
  );

  if (encryptedEvent.decryption.read instanceof EventDecryptionIdle) {
    encryptedEvent.decrypt();
  }

  const decryption = useObservableValue(encryptedEvent.decryption);

  if (decryption instanceof EventDecryptionIdle) {
    return (
      <Text size={size} truncate={truncate}>
        <MessageDecryptionIdle />
      </Text>
    );
  }

  if (decryption instanceof EventDecryptionPending) {
    return (
      <Text size={size} truncate={truncate}>
        <MessageDecryptionPending />
      </Text>
    );
  }

  if (decryption instanceof EventDecryptionSuccess) {
    return children(decryption.event);
  }

  const { cause, error } = decryption;

  if (cause) {
    return (
      <Text size={size} truncate={truncate}>
        <MessageDecryptionError
          message={
            cause instanceof Error ? cause.message : t('EncryptedEvent.unknown_error')
          }
        />
      </Text>
    );
  }

  if (!error) {
    return (
      <Text size={size} truncate={truncate}>
        <MessageDecryptionError message={t('EncryptedEvent.unknown_error')} />
      </Text>
    );
  }

  return (
    <Text size={size} truncate={truncate}>
      <MessageDecryptionError message={error.description} />
    </Text>
  );
}
