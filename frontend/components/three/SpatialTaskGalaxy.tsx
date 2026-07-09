'use client';

import React from 'react';
import { useSphere } from '@react-three/cannon';
import { OrbitControls } from '@react-three/drei';
import { useTaskStore } from '../../stores/taskStore';
import { Physics } from '@react-three/cannon';

const TaskPoint = ({ position, task }: { position: [number, number, number]; task: any }) => {
  const [ref] = useSphere(() => ({
    mass: 1,
    position,
    args: [0.15],
  }));

  return (
    <mesh ref={ref as any}>
      <sphereGeometry args={[0.15]} />
      <meshStandardMaterial color="#888888" />
    </mesh>
  );
};

const SpatialTaskGalaxy = () => {
  const tasks = useTaskStore((state) => state.tasks);

  const taskPositions = React.useMemo(() => {
    return tasks.map(() => {
      const radius = 5;
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);
      return [x, y, z] as [number, number, number];
    });
  }, [tasks]);

  return (
    <Physics>
      <OrbitControls />
      {tasks.map((task, index) => (
        <TaskPoint key={task.id} position={taskPositions[index]} task={task} />
      ))}
    </Physics>
  );
};

export default SpatialTaskGalaxy;
