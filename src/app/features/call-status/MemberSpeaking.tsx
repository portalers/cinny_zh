/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Box, Icon, Icons, Text } from 'folds';
import { RoomMembersAPI } from '../../hooks/useRoomMembers';

type MemberSpeakingProps = {
  membersAPI: RoomMembersAPI;
  speakers: Set<string>;
};
export function MemberSpeaking({ membersAPI, speakers }: MemberSpeakingProps) {
  const { t } = useTranslation();
  const speakingNames = Array.from(speakers).map((userId) => membersAPI.getName(userId));

  const components = {
    b: <b />,
    span: <Text as="span" size="Inherit" priority="300" />,
  };

  return (
    <Box alignItems="Center" gap="100">
      <Icon size="100" src={Icons.Mic} filled />
      <Text size="T200" truncate>
        {speakingNames.length === 1 && (
          <Trans
            i18nKey="FeatureCallStatus.MemberSpeaking.speaking_one"
            components={components}
            values={{ name: speakingNames[0] }}
            t={t}
          />
        )}
        {speakingNames.length === 2 && (
          <Trans
            i18nKey="FeatureCallStatus.MemberSpeaking.speaking_two"
            components={components}
            values={{ name1: speakingNames[0], name2: speakingNames[1] }}
            t={t}
          />
        )}
        {speakingNames.length === 3 && (
          <Trans
            i18nKey="FeatureCallStatus.MemberSpeaking.speaking_three"
            components={components}
            values={{
              name1: speakingNames[0],
              name2: speakingNames[1],
              name3: speakingNames[2],
            }}
            t={t}
          />
        )}
        {speakingNames.length > 3 && (
          <Trans
            i18nKey="FeatureCallStatus.MemberSpeaking.speaking_many"
            components={components}
            values={{
              name1: speakingNames[0],
              name2: speakingNames[1],
              name3: speakingNames[2],
              count: speakingNames.length - 3,
            }}
            t={t}
          />
        )}
      </Text>
    </Box>
  );
}
