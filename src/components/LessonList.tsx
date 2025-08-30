import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  color: #00d4ff;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  font-size: 1rem;
  color: #b8c5d6;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin: 1.5rem 0 2rem;
`;

const StatCard = styled.div`
  background: rgba(0, 212, 255, 0.08);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  padding: 1rem;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 1.8rem;
  font-weight: bold;
  color: #00d4ff;
`;

const StatLabel = styled.div`
  color: #b8c5d6;
`;

const FilterContainer = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
`;

const FilterButton = styled.button<{ $active: boolean }>`
  padding: 0.4rem 0.9rem;
  border: 1px solid ${p => p.$active ? '#00d4ff' : 'rgba(255,255,255,0.2)'};
  background: ${p => p.$active ? 'rgba(0,212,255,0.15)' : 'transparent'};
  color: ${p => p.$active ? '#00d4ff' : '#ffffff'};
  border-radius: 999px;
  cursor: pointer;
`;

const LessonsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1rem;
`;

const LessonCard = styled.div`
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  padding: 1rem;
  color: white;
  cursor: pointer;
  transition: transform 120ms ease, box-shadow 120ms ease;
  &:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(0,0,0,0.25); }
`;

const LessonHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const LessonNumber = styled.div`
  background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
  color: white;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
`;

const LessonStatus = styled.div<{ $completed: boolean }>`
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${p => p.$completed ? '#00ff88' : '#ff6b6b'};
  color: ${p => p.$completed ? '#000' : '#fff'};
`;

const LessonTitle = styled.h3`
  margin: 0.25rem 0;
  color: #00d4ff;
  font-size: 1.1rem;
`;

const LessonDescription = styled.p`
  color: #b8c5d6;
  font-size: 0.95rem;
  margin: 0.25rem 0 0.6rem;
`;

const LessonMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Difficulty = styled.span<{ $level: 'beginner' | 'intermediate' | 'advanced' | 'expert' }>`
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${p => p.$level === 'beginner' ? '#00ff88' : p.$level === 'intermediate' ? '#ffa500' : p.$level === 'advanced' ? '#ff6b6b' : '#8a2be2'};
  color: ${p => p.$level === 'beginner' ? '#000' : '#fff'};
`;

const Topic = styled.span`
  color: #b8c5d6;
  font-size: 0.9rem;
`;

type LessonDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

const TOTAL_LESSONS = 120;
function difficultyFor(id: number): LessonDifficulty {
  if (id <= 10) return 'beginner';
  if (id <= 40) return 'intermediate';
  if (id <= 80) return 'advanced';
  return 'expert';
}
function topicFor(id: number): string {
  if (id <= 10) return 'Punteros Básicos';
  if (id <= 40) return 'Punteros Inteligentes';
  if (id <= 80) return 'Avanzado';
  return 'Experto';
}

const lessons = Array.from({ length: TOTAL_LESSONS }, (_, i) => {
  const id = i + 1;
  return {
    id,
    title: `Lección ${id}`,
    description: `Contenido interactivo de la lección ${id}.`,
    difficulty: difficultyFor(id) as LessonDifficulty,
    topic: topicFor(id),
    completed: false
  };
});

export default function LessonList() {
  const navigate = useNavigate();
  const [filter, setFilter] = React.useState<'all' | 'beginner' | 'intermediate' | 'advanced' | 'completed' | 'pending'>('all');
  const [completedLessons] = React.useState<Set<number>>(new Set());

  const filteredLessons = lessons.filter(lesson => {
    if (filter === 'all') return true;
    if (filter === 'completed') return lesson.completed;
    if (filter === 'pending') return !lesson.completed;
    return lesson.difficulty === filter;
  });

  const completedCount = lessons.filter(l => l.completed).length;
  const totalLessons = lessons.length;

  const isLessonCompleted = (lessonId: number) => completedLessons.has(lessonId);

  const handleLessonClick = (lesson: any) => navigate(`/lessons/${lesson.id}`);

  return (
    <Container>
      <Header>
        <Title>🎯 Pointer Quest</Title>
        <Subtitle>Domina los punteros en C++ con visualizaciones y ejercicios</Subtitle>
      </Header>

      <StatsGrid>
        <StatCard>
          <StatNumber>{completedCount}</StatNumber>
          <StatLabel>Completadas</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{totalLessons}</StatNumber>
          <StatLabel>Total de Lecciones</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{Math.round((completedCount / Math.max(totalLessons,1)) * 100)}%</StatNumber>
          <StatLabel>Progreso</StatLabel>
        </StatCard>
      </StatsGrid>

      <FilterContainer>
        <FilterButton $active={filter === 'all'} onClick={() => setFilter('all')}>Todas</FilterButton>
        <FilterButton $active={filter === 'beginner'} onClick={() => setFilter('beginner')}>Principiante</FilterButton>
        <FilterButton $active={filter === 'intermediate'} onClick={() => setFilter('intermediate')}>Intermedio</FilterButton>
        <FilterButton $active={filter === 'advanced'} onClick={() => setFilter('advanced')}>Avanzado</FilterButton>
        <FilterButton $active={filter === 'completed'} onClick={() => setFilter('completed')}>Completadas</FilterButton>
        <FilterButton $active={filter === 'pending'} onClick={() => setFilter('pending')}>Pendientes</FilterButton>
      </FilterContainer>

      <LessonsGrid>
        {filteredLessons.map(lesson => (
          <LessonCard key={lesson.id} onClick={() => handleLessonClick(lesson)}>
            <LessonHeader>
              <LessonNumber>{lesson.id}</LessonNumber>
              <LessonStatus $completed={isLessonCompleted(lesson.id)}>
                {isLessonCompleted(lesson.id) ? '✓ Completada' : '❌ No Completado'}
              </LessonStatus>
            </LessonHeader>
            <LessonTitle>{lesson.title}</LessonTitle>
            <LessonDescription>{lesson.description}</LessonDescription>
            <LessonMeta>
              <Difficulty $level={lesson.difficulty}>
                {lesson.difficulty === 'beginner' ? 'Principiante' :
                 lesson.difficulty === 'intermediate' ? 'Intermedio' :
                 lesson.difficulty === 'advanced' ? 'Avanzado' : 'Experto'}
              </Difficulty>
              <Topic>{lesson.topic}</Topic>
            </LessonMeta>
          </LessonCard>
        ))}
      </LessonsGrid>
    </Container>
  );
}
