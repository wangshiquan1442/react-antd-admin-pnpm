import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useHelper, useFBX } from '@react-three/drei';
import * as THREE from 'three';

interface ForkliftProps {
  height?: string | number;
  width?: string | number;
  background?: string;
}

const Forklift: React.FC<ForkliftProps> = ({
  height = '100vh',
  width = '100vw',
  background = '#87ceeb'
}) => {
  const [isPanelVisible, setIsPanelVisible] = useState(false);
  const [selectedObjectName, setSelectedObjectName] = useState('');
  const [scaleFactor, setScaleFactor] = useState(1.1);
  const [opacity, setOpacity] = useState(0.6);
  const [isCanceling, setIsCanceling] = useState(false);
  
  // 处理对象选择的回调函数
  const handleObjectSelect = (object: THREE.Mesh | null) => {
    if (object) {
      setSelectedObjectName(object.name);
      setIsPanelVisible(true);
      setIsCanceling(false);
    } else {
      setSelectedObjectName('');
      setIsPanelVisible(false);
      // 恢复透明度和缩放倍数的默认值
      setOpacity(0.6);
      setScaleFactor(1.1);
    }
  };

  return (
    <div style={{ 
      position: 'relative', 
      height, 
      width,
      background,
      overflow: 'hidden'
    }}>
      <CanvasContainer
        onObjectSelect={handleObjectSelect}
        scaleFactor={scaleFactor}
        opacity={opacity}
        isCanceling={isCanceling}
        setIsCanceling={setIsCanceling}
      />
      
      {/* 控制面板 */}
      {isPanelVisible && (
        <div className="control-panel" style={{
          position: 'absolute',
          top: '20px',
          right: '120px',
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
          fontFamily: 'Arial, sans-serif',
          width: '250px',
          zIndex: 100
        }}>
          <h3 style={{
            margin: '0 0 15px 0',
            fontSize: '18px',
            color: '#333'
          }}>零部件({selectedObjectName})控制</h3>
          <div className="control-group" style={{
            marginBottom: '15px'
          }}>
            <label style={{
              display: 'block',
              marginBottom: '5px',
              fontSize: '14px',
              color: '#666'
            }}>缩放倍数: {scaleFactor.toFixed(2)}</label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={scaleFactor}
              onChange={(e) => setScaleFactor(parseFloat(e.target.value))}
              style={{
                width: '100%'
              }}
            />
          </div>
          <div className="control-group" style={{
            marginBottom: '15px'
          }}>
            <label style={{
              display: 'block',
              marginBottom: '5px',
              fontSize: '14px',
              color: '#666'
            }}>透明度: {opacity.toFixed(2)}</label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={opacity}
              onChange={(e) => setOpacity(parseFloat(e.target.value))}
              style={{
                width: '100%'
              }}
            />
          </div>
          <button
            onClick={() => {
              setIsCanceling(true);
              handleObjectSelect(null);
              // 恢复透明度和缩放倍数的默认值
              setOpacity(0.6);
              setScaleFactor(1.1);
            }}
            style={{
              width: '100%',
              padding: '8px',
              background: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#45a049'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#4caf50'}
          >
            取消选择
          </button>
        </div>
      )}
    </div>
  );
};

interface CanvasContainerProps {
  onObjectSelect: (object: THREE.Mesh | null) => void;
  scaleFactor: number;
  opacity: number;
  isCanceling: boolean;
  setIsCanceling: React.Dispatch<React.SetStateAction<boolean>>;
}

const CanvasContainer: React.FC<CanvasContainerProps> = ({
  onObjectSelect,
  scaleFactor,
  opacity,
  isCanceling,
  setIsCanceling
}) => {
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const [selectedObject, setSelectedObject] = useState<THREE.Mesh | null>(null);
  const originalMaterials = useRef<Map<THREE.Mesh, {
    material: THREE.Material | THREE.Material[];
    transparent: boolean;
    opacity: number;
    color: THREE.Color;
  }>>(new Map());
  const originalScales = useRef<Map<THREE.Mesh, THREE.Vector3>>(new Map());
  
  return (
    <Canvas
      style={{ height: '100%', width: '100%' }}
      dpr={[1, 2]}
      shadows={'soft'}
      camera={{ position: [-20, 10, 20], fov: 25, far: 2000 }}
      gl={{ logarithmicDepthBuffer: true, antialias: true }}
    >
      <SceneContent
        onObjectSelect={onObjectSelect}
        scaleFactor={scaleFactor}
        opacity={opacity}
        raycaster={raycaster}
        mouse={mouse}
        selectedObject={selectedObject}
        setSelectedObject={setSelectedObject}
        originalMaterials={originalMaterials}
        originalScales={originalScales}
        isCanceling={isCanceling}
        setIsCanceling={setIsCanceling}
      />
    </Canvas>
  );
};

interface SceneContentProps {
  onObjectSelect: (object: THREE.Mesh | null) => void;
  scaleFactor: number;
  opacity: number;
  raycaster: React.MutableRefObject<THREE.Raycaster>;
  mouse: React.MutableRefObject<THREE.Vector2>;
  selectedObject: THREE.Mesh | null;
  setSelectedObject: React.Dispatch<React.SetStateAction<THREE.Mesh | null>>;
  originalMaterials: React.MutableRefObject<Map<THREE.Mesh, {
    material: THREE.Material | THREE.Material[];
    transparent: boolean;
    opacity: number;
    color: THREE.Color;
  }>>;
  originalScales: React.MutableRefObject<Map<THREE.Mesh, THREE.Vector3>>;
  isCanceling: boolean;
  setIsCanceling: React.Dispatch<React.SetStateAction<boolean>>;
}

const SceneContent: React.FC<SceneContentProps> = ({
  onObjectSelect,
  scaleFactor,
  opacity,
  raycaster,
  mouse,
  selectedObject,
  setSelectedObject,
  originalMaterials,
  originalScales,
  isCanceling,
  setIsCanceling
}) => {
  const { camera, gl, scene } = useThree();
  
  // 恢复原始材质和缩放
  const restoreOriginalMaterial = React.useCallback((object: THREE.Mesh) => {
    if (originalMaterials.current.has(object)) {
      const original = originalMaterials.current.get(object);
      if (original) {
        // 恢复原始材质
        object.material = original.material;
      }
    }
    
    // 恢复原始缩放
    if (originalScales.current.has(object)) {
      const originalScale = originalScales.current.get(object);
      if (originalScale) {
        object.scale.copy(originalScale);
      }
    }
  }, [originalMaterials, originalScales]);
  
  // 高亮选中对象
  const highlightObject = React.useCallback((object: THREE.Mesh) => {
    // 确保对象有材质
    if (!object.material) {
      console.error('Object has no material:', object);
      return;
    }
    
    // 处理材质，支持单一材质和材质数组
    if (Array.isArray(object.material)) {
      // 克隆材质数组
      const clonedMaterials: THREE.Material[] = [];
      for (const material of object.material) {
        if (typeof material.clone === 'function') {
          const clonedMaterial = material.clone();
          clonedMaterial.color.set(0x4caf50);
          clonedMaterial.opacity = opacity;
          clonedMaterial.transparent = true;
          clonedMaterials.push(clonedMaterial);
        } else {
          console.warn('材质没有clone方法，跳过高亮设置:', object.name);
          clonedMaterials.push(material);
        }
      }
      object.material = clonedMaterials;
    } else if (object.material && typeof object.material.clone === 'function') {
      // 创建高亮材质（浅绿色，根据控制面板设置透明度）
      object.material = object.material.clone();
      object.material.color.set(0x4caf50);
      object.material.opacity = opacity;
      object.material.transparent = true;
    } else {
      console.warn('材质没有clone方法，跳过高亮设置:', object.name);
      return;
    }
    
    // 应用缩放倍数
    if (originalScales.current.has(object)) {
      const originalScale = originalScales.current.get(object);
      if (originalScale) {
        object.scale.copy(originalScale).multiplyScalar(scaleFactor);
      }
    }
  }, [opacity, scaleFactor, originalScales]);
  
  // 更新选中对象的缩放和透明度
  const updateSelectedObject = React.useCallback(() => {
    if (selectedObject) {
      // 恢复原始缩放，再应用新的缩放倍数
      if (originalScales.current.has(selectedObject)) {
        const originalScale = originalScales.current.get(selectedObject);
        if (originalScale) {
          selectedObject.scale.copy(originalScale).multiplyScalar(scaleFactor);
        }
      }
      
      // 更新透明度，支持单一材质和材质数组
      if (Array.isArray(selectedObject.material)) {
        for (const material of selectedObject.material) {
          if (typeof material.opacity !== 'undefined') {
            material.opacity = opacity;
          }
        }
      } else if (selectedObject.material && typeof selectedObject.material.opacity !== 'undefined') {
        selectedObject.material.opacity = opacity;
      }
    }
  }, [selectedObject, scaleFactor, opacity, originalScales]);
  
  // 清除选中状态
  const clearSelection = React.useCallback(() => {
    if (selectedObject) {
      restoreOriginalMaterial(selectedObject);
      setSelectedObject(null);
    }
  }, [selectedObject, restoreOriginalMaterial, setSelectedObject]);
  
  // 处理鼠标点击事件
  const handleClick = React.useCallback((event: React.MouseEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    mouse.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.current.setFromCamera(mouse.current, camera);
    
    // 计算射线与模型的交点
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    
    if (intersects.length > 0) {
      // 获取第一个点击的网格对象
      const clickedObject = intersects[0].object;
      
      // 如果点击的不是网格对象，寻找其父网格对象
      let meshObject: THREE.Mesh | null = null;
      let current = clickedObject;
      while (current && !(current instanceof THREE.Mesh)) {
        current = current.parent as THREE.Object3D;
      }
      if (current instanceof THREE.Mesh) {
        meshObject = current;
      }
      
      if (meshObject) {
        // 恢复之前选中对象的材质
        if (selectedObject) {
          restoreOriginalMaterial(selectedObject);
        }
        
        // 高亮当前选中对象
        highlightObject(meshObject);
        
        // 更新选中对象和名称
        setSelectedObject(meshObject);
        onObjectSelect(meshObject);
      }
    } else {
      // 点击空白处，取消所有选中
      clearSelection();
      onObjectSelect(null);
    }
  }, [selectedObject, raycaster, mouse, camera, scene, originalMaterials, originalScales, scaleFactor, opacity, setSelectedObject, onObjectSelect, restoreOriginalMaterial, highlightObject, clearSelection]);
  
  // 添加点击事件监听
  useEffect(() => {
    const canvas = gl.domElement;
    
    const handleCanvasClick = (event: MouseEvent) => {
      handleClick(event as unknown as React.MouseEvent);
    };
    
    canvas.addEventListener('click', handleCanvasClick);
    
    return () => {
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [gl.domElement, handleClick]);
  
  // 监听scaleFactor、opacity和selectedObject变化，更新选中对象
  useEffect(() => {
    updateSelectedObject();
  }, [scaleFactor, opacity, selectedObject]);
  
  // 监听isCanceling状态变化，处理取消选择
  useEffect(() => {
    if (isCanceling) {
      clearSelection();
      setIsCanceling(false);
    }
  }, [isCanceling]);
  
  return (
    <>
      <OrbitControls 
        makeDefault
        minDistance={5} 
        maxDistance={200}
        maxPolarAngle={(Math.PI * 75) / 180}
      />
      
      {/* 灯光 */}
      <ambientLight color="#fff" intensity={0.5} />
      <directionalLight 
        castShadow
        color="#fff" 
        intensity={0.8} 
        position={[5, 10, 7.5]}
        shadow-mapSize={[1024, 1024]}
      />
      
      {/* 网格 */}
      <gridHelper args={[20, 20]} />
      
      {/* 坐标轴辅助器 */}
      <axesHelper args={[10]} />
      
      {/* 加载FBX模型 */}
      <ForkliftModel 
        onModelLoaded={(model) => {
          // 先保存原始材质，然后再进行半透明处理
          model.traverse((child) => {
            if (child instanceof THREE.Mesh && child.material) {
              // 保存原始材质和缩放
              originalMaterials.current.set(child, {
                material: child.material,
                transparent: child.material.transparent,
                opacity: child.material.opacity,
                color: child.material.color ? child.material.color.clone() : new THREE.Color(0xffffff),
              });
              originalScales.current.set(child, child.scale.clone());
              
              // 创建半透明材质，仅当材质有clone方法时
              if (typeof child.material.clone === 'function') {
                let newMaterial: THREE.Material | THREE.Material[];
                if (Array.isArray(child.material)) {
                  newMaterial = child.material.map(material => {
                    const cloned = material.clone();
                    cloned.transparent = true;
                    cloned.opacity = 0.6;
                    return cloned;
                  });
                } else {
                  newMaterial = child.material.clone();
                  newMaterial.transparent = true;
                  newMaterial.opacity = 0.6;
                }
                child.material = newMaterial;
              } else {
                console.warn('材质没有clone方法，跳过半透明设置:', child.name);
              }
            }
          });
        }}
      />
    </>
  );
};

interface ForkliftModelProps {
  onModelLoaded: (model: THREE.Object3D) => void;
}

const ForkliftModel: React.FC<ForkliftModelProps> = ({ onModelLoaded }) => {
  const groupRef = useRef<THREE.Group>(null);
  const forkLeftObject = useRef<THREE.Object3D | null>(null);
  const forkLeftOriginalPosition = useRef(new THREE.Vector3());
  const animationSpeed = 10;
  const animationAmplitude = 150;
  const animationDirection = useRef(1);
  const currentYOffset = useRef(0);
  
  // 使用useFBX钩子加载模型
  const model = useFBX('/assets/r15-15.fbx');
  
  // 模型加载完成后处理
  useEffect(() => {
    if (model && groupRef.current && !groupRef.current.children.length) {
      console.log('FBX模型加载成功', model);
      
      // 直接设置缩放比例，固定为0.02
      const scale = 0.02;
      console.log('应用缩放比例:', scale);
      
      // 重置模型变换
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0);
      model.scale.set(1, 1, 1);
      
      // 计算原始模型边界盒
      const originalBox = new THREE.Box3().setFromObject(model);
      const originalCenter = originalBox.getCenter(new THREE.Vector3());
      
      console.log('模型原始中心:', originalCenter);
      
      // 先将模型几何中心移到原点
      model.position.sub(originalCenter);
      
      // 应用缩放
      model.scale.setScalar(scale);
      
      // 应用旋转：沿x轴逆时针旋转90度
      model.rotation.x = Math.PI / 2;
      
      // 计算缩放和旋转后的边界盒
      const transformedBox = new THREE.Box3().setFromObject(model);
      const transformedMin = transformedBox.min;
      const transformedMax = transformedBox.max;
      
      console.log('缩放旋转后边界盒最小值:', transformedMin);
      console.log('缩放旋转后边界盒最大值:', transformedMax);
      
      // 调整位置，使模型底部完全置于网格上方（y=0）
      // 计算模型底部到原点的距离
      const bottomOffset = transformedMin.y;
      model.position.y -= bottomOffset;
      
      // 确保模型在x和z轴上居中
      model.position.x = 0;
      model.position.z = 0;
      
      // 半透明材质处理已移至 onModelLoaded 回调中
      
      // 查找name为fork-left的对象
      let found = false;
      model.traverse((child) => {
        if (child.name === 'fork-left') {
          forkLeftObject.current = child;
          // 保存原始位置
          forkLeftOriginalPosition.current.copy(child.position);
          console.log('找到fork-left对象，原始位置:', forkLeftOriginalPosition.current);
          found = true;
          
          // 为找到的对象添加明显的颜色标记，方便观察
          if (child instanceof THREE.Mesh) {
            if (Array.isArray(child.material)) {
              const clonedMaterials = [];
              for (const material of child.material) {
                if (typeof material.clone === 'function') {
                  const clonedMaterial = material.clone();
                  clonedMaterial.color.set(0xff0000);
                  clonedMaterials.push(clonedMaterial);
                } else {
                  console.warn('材质没有clone方法，跳过颜色设置:', child.name);
                  clonedMaterials.push(material);
                }
              }
              child.material = clonedMaterials;
            } else if (child.material && typeof child.material.clone === 'function') {
              child.material = child.material.clone();
              child.material.color.set(0xff0000);
            } else {
              console.warn('材质没有clone方法，跳过颜色设置:', child.name);
            }
          }
        }
      });
      
      if (!found) {
        console.warn('未找到name为fork-left的对象');
      }
      
      // 将模型添加到组中
      groupRef.current.add(model);
      onModelLoaded(model);
    }
  }, [model, onModelLoaded]);
  
  // 实现fork-left对象的匀速上下运动
  useFrame(() => {
    if (forkLeftObject.current) {
      // 计算每帧的移动距离
      const moveDistance = 0.1 * animationSpeed;
      
      // 更新当前z偏移量
      currentYOffset.current += moveDistance * animationDirection.current;
      
      // 检查是否到达边界
      if (currentYOffset.current >= animationAmplitude) {
        // 到达最高点，改变方向向下运动
        currentYOffset.current = animationAmplitude;
        animationDirection.current = -1;
      } else if (currentYOffset.current <= 0) {
        // 到达最低点（起始点），改变方向向上运动
        currentYOffset.current = 0;
        animationDirection.current = 1;
      }
      
      // 设置对象位置
      forkLeftObject.current.position.set(
        forkLeftOriginalPosition.current.x,
        forkLeftOriginalPosition.current.y,
        forkLeftOriginalPosition.current.z - currentYOffset.current
      );
    }
  });
  
  return <group ref={groupRef} />;
};

export default Forklift;