import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useStudentProgress } from '../context/StudentProgressContext';
import { ActivityCharts } from '../progress/ActivityCharts';
import { topicName } from '../progress/course';
import { Choices, MainLink, Muted, Page, Table } from '../progress/Page';
import { formatNumber, formatTime } from '../progress/text';

/** How many periods each option has, and of how many days. */
const PERIODS = {
  week: { periods: 7, days: 1 },
  month: { periods: 30, days: 1 },
  quarter: { periods: 13, days: 7 },
};
type Period = keyof typeof PERIODS;

const texts = {
  en: {
    title: 'Analytics',
    intro: 'What you have studied and when. Every number comes from the lessons that you finish.',
    empty: 'There is nothing to show yet: finish a lesson and its numbers will appear here.',
    goToLessons: 'Go to the lessons',
    activity: 'Activity',
    period: 'Period',
    periods: { week: '7 days', month: '30 days', quarter: '13 weeks' },
    noActivity: 'You did not finish any lesson in this period.',
    byTopic: 'By topic, since you started',
    topic: 'Topic',
    completed: 'Completed',
    averageScore: 'Average score',
    attempts: 'Attempts',
    time: 'Time',
    of: 'of',
  },
  es: {
    title: 'Analítica',
    intro: 'Qué has estudiado y cuándo. Todos los números salen de las lecciones que terminas.',
    empty: 'Todavía no hay nada que enseñar: termina una lección y sus números aparecerán aquí.',
    goToLessons: 'Ir a las lecciones',
    activity: 'Actividad',
    period: 'Periodo',
    periods: { week: '7 días', month: '30 días', quarter: '13 semanas' },
    noActivity: 'No terminaste ninguna lección en este periodo.',
    byTopic: 'Por temas, desde que empezaste',
    topic: 'Tema',
    completed: 'Completadas',
    averageScore: 'Nota media',
    attempts: 'Intentos',
    time: 'Tiempo',
    of: 'de',
  },
};

export default function AnalyticsPage() {
  const { language } = useApp().state;
  const text = texts[language];
  const { getAllProgress, getActivity, getTopicProgress } = useStudentProgress();
  const [period, setPeriod] = useState<Period>('week');

  if (getAllProgress().length === 0)
    return (
      <Page title={text.title} intro={text.intro}>
        <section>
          <p>{text.empty}</p>
          <div>
            <MainLink to="/lessons">{text.goToLessons}</MainLink>
          </div>
        </section>
      </Page>
    );

  const { periods, days } = PERIODS[period];
  const activity = getActivity(periods, days);
  return (
    <Page title={text.title} intro={text.intro}>
      <section aria-labelledby="activity">
        <h2 id="activity">{text.activity}</h2>
        <Choices
          label={text.period}
          options={(Object.keys(PERIODS) as Period[]).map((id) => ({ id, name: text.periods[id] }))}
          chosen={period}
          onChoose={setPeriod}
        />
        {activity.some(({ attempts }) => attempts > 0) ? (
          <ActivityCharts activity={activity} isWeekly={days > 1} />
        ) : (
          <Muted>{text.noActivity}</Muted>
        )}
      </section>

      <section aria-labelledby="topics">
        <h2 id="topics">{text.byTopic}</h2>
        <Table aria-labelledby="topics">
          <thead>
            <tr>
              <th scope="col">{text.topic}</th>
              <th scope="col">{text.completed}</th>
              <th scope="col">{text.averageScore}</th>
              <th scope="col">{text.attempts}</th>
              <th scope="col">{text.time}</th>
            </tr>
          </thead>
          <tbody>
            {getTopicProgress().map((topic) => (
              <tr key={topic.topic}>
                <th scope="row">{topicName(topic.topic)[language]}</th>
                <td>
                  {topic.completed} {text.of} {topic.total}
                </td>
                <td>
                  {topic.averageScore === null ? '—' : formatNumber(topic.averageScore, language)}
                </td>
                <td>{topic.attempts}</td>
                <td>{formatTime(topic.timeSpent)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
    </Page>
  );
}
