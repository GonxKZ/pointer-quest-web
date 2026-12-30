import { useState } from 'react';
import styled from 'styled-components';
import { useApp } from '../context/AppContext';
import { useAchievements } from '../hooks/useStudentProgress';
import { ACHIEVEMENTS, type Achievement, type AchievementType } from '../progress/achievements';
import { Button } from '../progress/controls';
import { Choices, Muted, Page } from '../progress/Page';
import { count, formatDate } from '../progress/text';

type State = 'all' | 'achieved' | 'locked';
type Kind = 'any' | AchievementType;

const STATES: State[] = ['all', 'achieved', 'locked'];
const KINDS: Kind[] = ['any', 'completion', 'perfect', 'streak', 'speed', 'exploration'];

const texts = {
  en: {
    title: 'Achievements',
    intro: 'They come from the lessons that you finish.',
    total: (achieved: number) => `You have ${achieved} of ${ACHIEVEMENTS.length}.`,
    byState: 'By state',
    states: { all: 'All', achieved: 'Achieved', locked: 'Still to achieve' },
    byKind: 'By kind',
    kinds: {
      any: 'Any kind',
      completion: 'Lessons',
      perfect: 'Scores',
      streak: 'Streaks',
      speed: 'Time',
      exploration: 'Topics',
    },
    shown: count('achievement', 'achievements'),
    achievedOn: (date: string) => `Achieved on ${date}`,
    notYet: 'Not yet',
    new: 'New',
    notice: 'New achievement',
    close: 'Close',
  },
  es: {
    title: 'Logros',
    intro: 'Salen de las lecciones que terminas.',
    total: (achieved: number) => `Tienes ${achieved} de ${ACHIEVEMENTS.length}.`,
    byState: 'Por estado',
    states: { all: 'Todos', achieved: 'Conseguidos', locked: 'Por conseguir' },
    byKind: 'Por tipo',
    kinds: {
      any: 'De cualquier tipo',
      completion: 'Lecciones',
      perfect: 'Notas',
      streak: 'Rachas',
      speed: 'Tiempo',
      exploration: 'Temas',
    },
    shown: count('logro', 'logros'),
    achievedOn: (date: string) => `Conseguido el ${date}`,
    notYet: 'Todavía no',
    new: 'Nuevo',
    notice: 'Logro nuevo',
    close: 'Cerrar',
  },
};

const Notice = styled.div`
  position: fixed;
  z-index: ${({ theme }) => theme.zIndex.toast};
  /* Under the buttons of the theme and of the 3D view */
  top: 5rem;
  right: 1rem;
  display: grid;
  gap: 0.5rem;
  width: min(22rem, calc(100% - 2rem));
  padding: 1rem;
  border: 2px solid ${({ theme }) => theme.colors.border.success};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ theme }) => theme.colors.text.inverse};
  color: ${({ theme }) => theme.colors.text.primary};
`;

interface AchievementNotificationProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

/** It stays until somebody closes it, because not everybody reads at the same speed. */
export function AchievementNotification({ achievement, onDismiss }: AchievementNotificationProps) {
  const { language } = useApp().state;
  const text = texts[language];
  return (
    <div role="status">
      {achievement && (
        <Notice>
          <span>{text.notice}</span>
          <strong>
            <span aria-hidden>{achievement.icon}</span> {achievement.name[language]}
          </strong>
          <p>{achievement.description[language]}</p>
          <div>
            <Button type="button" onClick={onDismiss}>
              {text.close}
            </Button>
          </div>
        </Notice>
      )}
    </div>
  );
}

const List = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
  gap: 1.5rem 2rem;
  list-style: none;

  li {
    display: flex;
    gap: 1rem;
  }

  h2 {
    font-size: 1.125rem;
  }
`;

const Icon = styled.span<{ $isAchieved: boolean }>`
  font-size: 2rem;
  line-height: 1.2;
  filter: ${({ $isAchieved }) => ($isAchieved ? 'none' : 'grayscale(1)')};
`;

export function AchievementGallery() {
  const { language } = useApp().state;
  const text = texts[language];
  const { achievements, unlockedAchievements } = useAchievements();
  const [state, setState] = useState<State>('all');
  const [kind, setKind] = useState<Kind>('any');

  const shown = ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    unlockedAt: achievements.find(({ id }) => id === achievement.id)?.unlockedAt,
    isNew: unlockedAchievements.some(({ id }) => id === achievement.id),
  })).filter(
    ({ type, unlockedAt }) =>
      (kind === 'any' || type === kind) &&
      (state === 'all' || (unlockedAt !== undefined) === (state === 'achieved')),
  );

  return (
    <Page title={text.title} intro={text.intro}>
      <section>
        <p>{text.total(achievements.length)}</p>
        <Choices
          label={text.byState}
          options={STATES.map((id) => ({ id, name: text.states[id] }))}
          chosen={state}
          onChoose={setState}
        />
        <Choices
          label={text.byKind}
          options={KINDS.map((id) => ({ id, name: text.kinds[id] }))}
          chosen={kind}
          onChoose={setKind}
        />
        <Muted role="status">{text.shown(shown.length)}</Muted>
        <List>
          {shown.map(({ id, icon, name, description, unlockedAt, isNew }) => (
            <li key={id}>
              <Icon aria-hidden $isAchieved={unlockedAt !== undefined}>
                {icon}
              </Icon>
              <div>
                <h2>{name[language]}</h2>
                <p>{description[language]}</p>
                <Muted>
                  {unlockedAt ? text.achievedOn(formatDate(unlockedAt, language)) : text.notYet}
                  {isNew && ` · ${text.new}`}
                </Muted>
              </div>
            </li>
          ))}
        </List>
      </section>
    </Page>
  );
}
