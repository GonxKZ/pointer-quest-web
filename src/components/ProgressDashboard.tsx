import styled from 'styled-components';
import { useApp } from '../context/AppContext';
import { Progress } from '../design-system';
import { useProgressStats, useStudentProgress } from '../hooks/useStudentProgress';
import { TOTAL_LESSONS, topicName } from '../progress/course';
import { Figures, MainLink, Muted, Page, Table, TextLink } from '../progress/Page';
import { count, formatDate, formatNumber, formatTime } from '../progress/text';

const WEEKLY_GOAL = 5;

const texts = {
  en: {
    title: 'Your progress',
    intro: 'It comes from the lessons that you have finished, and it is kept only in this browser.',
    completed: (number: number) => `${number} of ${TOTAL_LESSONS} lessons completed`,
    start: 'Start with lesson 1',
    next: (id: number) => `Go on with lesson ${id}`,
    finished: 'You have completed the whole course.',
    figures: 'Figures',
    averageScore: 'Average score',
    noScores: 'No scores yet',
    time: 'Time in lessons',
    currentStreak: 'Current streak',
    longestStreak: 'Longest streak',
    days: count('day', 'days'),
    weeklyGoal: 'Weekly goal',
    goal: (number: number) => `${number} of ${WEEKLY_GOAL} lessons`,
    lastWeek: 'Lessons completed in the last seven days',
    topics: 'Topics',
    topic: 'Topic',
    range: (range: string) => `Lessons ${range}`,
    completedLessons: 'Completed',
    of: (completed: number, total: number) => `${completed} of ${total}`,
    lessons: 'Your lessons',
    noLessons:
      'There is no lesson yet. Each one that you finish appears here with your best score.',
    lesson: 'Lesson',
    bestScore: 'Best score',
    noScore: 'No score',
    attempts: 'Attempts',
    completedOn: 'Completed on',
    notYet: 'Not yet',
    achievements: 'Achievements',
    noAchievements: 'The first one comes with your first lesson.',
    allAchievements: 'See all the achievements',
  },
  es: {
    title: 'Tu progreso',
    intro: 'Sale de las lecciones que has terminado y se guarda solo en este navegador.',
    completed: (number: number) => `${number} de ${TOTAL_LESSONS} lecciones completadas`,
    start: 'Empezar por la lección 1',
    next: (id: number) => `Seguir con la lección ${id}`,
    finished: 'Has completado el curso entero.',
    figures: 'Cifras',
    averageScore: 'Nota media',
    noScores: 'Aún sin notas',
    time: 'Tiempo en lecciones',
    currentStreak: 'Racha actual',
    longestStreak: 'Racha más larga',
    days: count('día', 'días'),
    weeklyGoal: 'Meta semanal',
    goal: (number: number) => `${number} de ${WEEKLY_GOAL} lecciones`,
    lastWeek: 'Lecciones completadas en los últimos siete días',
    topics: 'Temas',
    topic: 'Tema',
    range: (range: string) => `Lecciones ${range}`,
    completedLessons: 'Completadas',
    of: (completed: number, total: number) => `${completed} de ${total}`,
    lessons: 'Tus lecciones',
    noLessons: 'Todavía no hay ninguna. Cada una que termines aparece aquí con tu mejor nota.',
    lesson: 'Lección',
    bestScore: 'Mejor nota',
    noScore: 'Sin nota',
    attempts: 'Intentos',
    completedOn: 'Completada el',
    notYet: 'Todavía no',
    achievements: 'Logros',
    noAchievements: 'El primero llega con tu primera lección.',
    allAchievements: 'Ver todos los logros',
  },
};

const Lead = styled.div`
  display: grid;
  gap: 1rem;
  margin-top: 2rem;

  p {
    font-size: clamp(1.25rem, 4vw, 1.75rem);
    font-weight: 600;
  }
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
  gap: 0 3rem;
`;

const Week = styled.ol`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  list-style: none;
  text-align: center;

  span {
    display: block;
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Range = styled(Muted)`
  font-weight: 400;
  white-space: nowrap;
`;

const Achievements = styled.ul`
  display: grid;
  gap: 0.75rem;
  list-style: none;

  li {
    display: flex;
    gap: 0.75rem;
  }
`;

export function ProgressDashboard() {
  const { language } = useApp().state;
  const text = texts[language];
  const { getAllProgress, achievements } = useStudentProgress();
  const { stats, topicProgress, lastWeek, completedThisWeek, nextLesson } = useProgressStats();
  const lessons = getAllProgress().sort((one, other) => one.lessonId - other.lessonId);
  const score = (average: number | null) =>
    average === null ? '—' : formatNumber(average, language);

  return (
    <Page title={text.title} intro={text.intro}>
      <Lead>
        <p>{text.completed(stats.completedLessons)}</p>
        <Progress
          value={stats.completedLessons}
          max={TOTAL_LESSONS}
          showLabel={false}
          label={text.completed(stats.completedLessons)}
        />
        {nextLesson === null ? (
          <Muted>{text.finished}</Muted>
        ) : (
          <div>
            <MainLink to={`/lessons/${nextLesson}`}>
              {lessons.length === 0 ? text.start : text.next(nextLesson)}
            </MainLink>
          </div>
        )}
      </Lead>

      <section aria-labelledby="figures">
        <h2 id="figures">{text.figures}</h2>
        <Figures>
          <div>
            <dt>{text.averageScore}</dt>
            <dd>{stats.averageScore === null ? text.noScores : score(stats.averageScore)}</dd>
          </div>
          <div>
            <dt>{text.time}</dt>
            <dd>{formatTime(stats.totalTimeSpent)}</dd>
          </div>
          <div>
            <dt>{text.currentStreak}</dt>
            <dd>{text.days(stats.currentStreak)}</dd>
          </div>
          <div>
            <dt>{text.longestStreak}</dt>
            <dd>{text.days(stats.longestStreak)}</dd>
          </div>
          <div>
            <dt>{text.weeklyGoal}</dt>
            <dd>{text.goal(completedThisWeek)}</dd>
          </div>
        </Figures>
        <Muted id="last-week">{text.lastWeek}</Muted>
        <Week aria-labelledby="last-week">
          {lastWeek.map(({ date, lessonsCompleted }) => (
            <li key={date.getTime()}>
              <span>{date.toLocaleDateString(language, { weekday: 'short' })}</span>
              {lessonsCompleted}
            </li>
          ))}
        </Week>
      </section>

      <Columns>
        <section aria-labelledby="topics">
          <h2 id="topics">{text.topics}</h2>
          <Table>
            <thead>
              <tr>
                <th scope="col">{text.topic}</th>
                <th scope="col">{text.completedLessons}</th>
                <th scope="col">{text.averageScore}</th>
              </tr>
            </thead>
            <tbody>
              {topicProgress.map((topic) => (
                <tr key={topic.topic}>
                  <th scope="row">
                    {topicName(topic.topic)[language]}
                    <Range>{text.range(topic.range)}</Range>
                  </th>
                  <td>
                    {text.of(topic.completed, topic.total)}
                    <Progress
                      value={topic.completed}
                      max={topic.total}
                      showLabel={false}
                      label={topicName(topic.topic)[language]}
                    />
                  </td>
                  <td>{score(topic.averageScore)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </section>

        <section aria-labelledby="achievements">
          <h2 id="achievements">{text.achievements}</h2>
          {achievements.length === 0 && <Muted>{text.noAchievements}</Muted>}
          <Achievements>
            {achievements
              .slice(-3)
              .reverse()
              .map(({ id, icon, name, unlockedAt }) => (
                <li key={id}>
                  <span aria-hidden>{icon}</span>
                  <div>
                    <strong>{name[language]}</strong>
                    <Muted>{formatDate(unlockedAt, language)}</Muted>
                  </div>
                </li>
              ))}
          </Achievements>
          <div>
            <TextLink to="/achievements">{text.allAchievements}</TextLink>
          </div>
        </section>
      </Columns>

      <section aria-labelledby="lessons">
        <h2 id="lessons">{text.lessons}</h2>
        {lessons.length === 0 ? (
          <Muted>{text.noLessons}</Muted>
        ) : (
          <Table>
            <thead>
              <tr>
                <th scope="col">{text.lesson}</th>
                <th scope="col">{text.bestScore}</th>
                <th scope="col">{text.attempts}</th>
                <th scope="col">{text.completedOn}</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr key={lesson.lessonId}>
                  <th scope="row">
                    <TextLink to={`/lessons/${lesson.lessonId}`}>
                      {text.lesson} {lesson.lessonId}
                    </TextLink>
                  </th>
                  <td>{lesson.score === null ? text.noScore : score(lesson.score)}</td>
                  <td>{lesson.attempts}</td>
                  <td>
                    {lesson.completedAt ? formatDate(lesson.completedAt, language) : text.notYet}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </section>
    </Page>
  );
}

export default ProgressDashboard;
