import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader.js';
import gsap from 'gsap';

export type DisplayMode = 'structural' | 'computing' | 'heatmap';

export class RobotThreeScene {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private composer: EffectComposer;
  private outlinePass: OutlinePass;
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  
  private robotGroup: THREE.Group | null = null;
  private bones: Record<string, THREE.Object3D> = {};
  private meshes: Record<string, THREE.Mesh> = {};
  
  private onPartClick: (partId: string) => void;
  private isAnimating: boolean = false;
  private currentMode: DisplayMode = 'structural';
  
  private flowLines: THREE.Line[] = [];

  constructor(container: HTMLElement, onPartClick: (partId: string) => void) {
    this.container = container;
    this.onPartClick = onPartClick;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0f1a);
    
    this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    this.camera.position.set(4, 3, 6);
    
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);
    
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    
    this.setupLights();
    this.setupPostProcessing();
    this.createDummyRobot(); // Using a procedural robot for reliability
    
    window.addEventListener('resize', this.onResize.bind(this));
    this.renderer.domElement.addEventListener('click', this.onClick.bind(this));
    
    this.animate();
  }

  private setupLights() {
    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0x00aaff, 1.5);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(0x00ffff, 1, 10);
    pointLight.position.set(-2, 2, 2);
    this.scene.add(pointLight);
  }

  private setupPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);
    
    this.outlinePass = new OutlinePass(
      new THREE.Vector2(this.container.clientWidth, this.container.clientHeight),
      this.scene,
      this.camera
    );
    this.outlinePass.edgeStrength = 5;
    this.outlinePass.edgeGlow = 1;
    this.outlinePass.visibleEdgeColor.set(0x00ffff);
    this.composer.addPass(this.outlinePass);
    
    const gammaPass = new ShaderPass(GammaCorrectionShader);
    this.composer.addPass(gammaPass);
  }

  // Create a procedural robot with the required parts (Refined for Unitree G1 look)
  private createDummyRobot() {
    this.robotGroup = new THREE.Group();
    this.scene.add(this.robotGroup);

    const material = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.9, roughness: 0.1 });
    const jointMaterial = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8, roughness: 0.3 });

    // Chest (Main Controller) - Slimmer for G1
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.4), material.clone());
    chest.name = "Chest_MainController";
    chest.position.y = 1.6;
    this.robotGroup.add(chest);
    this.meshes["Chest_MainController"] = chest;

    // Head - More integrated look
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), material.clone());
    head.name = "Head";
    head.position.y = 0.6; 
    chest.add(head);
    this.meshes["Head"] = head;

    // Arms - Multi-segment for better look
    const createArm = (side: 'Left' | 'Right') => {
      const armGroup = new THREE.Group();
      armGroup.name = `${side}_Arm`;
      armGroup.position.set(side === 'Left' ? -0.45 : 0.45, 0.3, 0);
      
      const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.6, 0.15), material.clone());
      upperArm.position.y = -0.3;
      armGroup.add(upperArm);
      
      const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.6, 0.12), material.clone());
      lowerArm.position.y = -0.9;
      armGroup.add(lowerArm);
      
      chest.add(armGroup);
      this.meshes[`${side}_Arm`] = armGroup as any;
    };

    createArm('Left');
    createArm('Right');

    // Legs - Multi-segment
    const createLeg = (side: 'Left' | 'Right') => {
      const legGroup = new THREE.Group();
      legGroup.name = `${side}_Knee`;
      legGroup.position.set(side === 'Left' ? -0.2 : 0.2, -0.4, 0);
      
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 0.2), material.clone());
      thigh.position.y = -0.4;
      legGroup.add(thigh);
      
      const calf = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.8, 0.15), material.clone());
      calf.position.y = -1.2;
      legGroup.add(calf);
      
      chest.add(legGroup);
      this.meshes[`${side}_Knee`] = legGroup as any;
    };

    createLeg('Left');
    createLeg('Right');

    // Battery - Integrated in back
    const battery = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.2), material.clone());
    battery.name = "Battery_Module";
    battery.position.set(0, 0, -0.3);
    chest.add(battery);
    this.meshes["Battery_Module"] = battery;

    // Store original materials
    Object.values(this.meshes).forEach(obj => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as any).userData.originalMaterial = (child as THREE.Mesh).material;
        }
      });
    });
  }

  private onResize() {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.composer.setSize(this.container.clientWidth, this.container.clientHeight);
  }

  private onClick(event: MouseEvent) {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / this.container.clientWidth) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / this.container.clientHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.robotGroup!.children, true);

    if (intersects.length > 0) {
      let object = intersects[0].object;
      while (object && !this.meshes[object.name]) {
        object = object.parent as THREE.Object3D;
      }
      
      if (object && this.meshes[object.name]) {
        this.triggerPartAction(object.name);
      }
    }
  }

  public triggerPartAction(partId: string) {
    if (this.isAnimating && partId !== "Battery_Module") return;

    const mesh = this.meshes[partId];
    if (!mesh) return;

    this.onPartClick(partId);
    this.outlinePass.selectedObjects = [mesh];

    // Animation Logic
    switch(partId) {
      case 'Head':
        this.animateHead(mesh);
        break;
      case 'Left_Arm':
      case 'Right_Arm':
        this.animateArm(mesh);
        break;
      case 'Left_Knee':
      case 'Right_Knee':
        this.animateKnee(mesh);
        break;
      case 'Battery_Module':
        this.animateBattery(mesh);
        break;
      default:
        // Chest only highlights
        break;
    }
  }

  private animateHead(mesh: THREE.Object3D) {
    this.isAnimating = true;
    const tl = gsap.timeline({ onComplete: () => { this.isAnimating = false; } });
    tl.to(mesh.rotation, { y: Math.PI / 6, duration: 0.3, ease: "power2.inOut" })
      .to(mesh.rotation, { y: -Math.PI / 6, duration: 0.6, ease: "power2.inOut" })
      .to(mesh.rotation, { y: 0, duration: 0.3, ease: "power2.inOut", delay: 0.5 });
  }

  private animateArm(mesh: THREE.Object3D) {
    this.isAnimating = true;
    gsap.to(mesh.rotation, {
      x: -Math.PI / 4,
      duration: 0.5,
      ease: "power2.out",
      onComplete: () => {
        gsap.to(mesh.rotation, {
          x: 0,
          duration: 0.5,
          delay: 0.5,
          ease: "power2.in",
          onComplete: () => { this.isAnimating = false; }
        });
      }
    });
  }

  private animateKnee(mesh: THREE.Object3D) {
    this.isAnimating = true;
    gsap.to(mesh.rotation, {
      x: Math.PI / 6,
      duration: 0.4,
      ease: "power2.out",
      onComplete: () => {
        gsap.to(mesh.rotation, {
          x: 0,
          duration: 0.4,
          delay: 0.5,
          ease: "power2.in",
          onComplete: () => { this.isAnimating = false; }
        });
      }
    });
  }

  private animateBattery(mesh: THREE.Mesh) {
    const mat = mesh.material as THREE.MeshStandardMaterial;
    gsap.to(mat.emissive, {
      r: 0, g: 1, b: 1,
      duration: 0.2,
      repeat: 5,
      yoyo: true,
      onComplete: () => {
        mat.emissive.set(0x000000);
      }
    });
  }

  public setMode(mode: DisplayMode, partsData: any) {
    this.currentMode = mode;
    this.clearFlowLines();

    Object.entries(this.meshes).forEach(([id, obj]) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
          
          if (mode === 'heatmap') {
            const powerVal = partsData[id]?.powerValue || 0;
            const color = new THREE.Color().setHSL((100 - powerVal) / 360, 1, 0.5);
            mat.color.copy(color);
            mat.emissive.copy(color).multiplyScalar(0.2);
          } else if (mode === 'computing') {
            mat.color.set(0x112233);
            mat.emissive.set(0x001122);
          } else {
            const originalMat = (child as any).userData.originalMaterial;
            if (originalMat) {
              mat.color.copy(originalMat.color);
              mat.emissive.copy(originalMat.emissive);
            }
          }
        }
      });

      if (mode === 'computing' && id !== 'Chest_MainController') {
        this.createFlowLine(obj, this.meshes['Chest_MainController']);
      }
    });
  }

  private createFlowLine(startObj: THREE.Object3D, endObj: THREE.Object3D) {
    const start = new THREE.Vector3();
    const end = new THREE.Vector3();
    startObj.getWorldPosition(start);
    endObj.getWorldPosition(end);

    const curve = new THREE.CatmullRomCurve3([
      start,
      new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5).add(new THREE.Vector3(0.2, 0.2, 0.2)),
      end
    ]);

    const points = curve.getPoints(50);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.5 });
    const line = new THREE.Line(geometry, material);
    this.scene.add(line);
    this.flowLines.push(line);
  }

  private clearFlowLines() {
    this.flowLines.forEach(line => this.scene.remove(line));
    this.flowLines = [];
  }

  private animate() {
    requestAnimationFrame(this.animate.bind(this));
    this.controls.update();
    
    if (this.currentMode === 'computing') {
      this.flowLines.forEach(line => {
        (line.material as THREE.LineBasicMaterial).opacity = 0.3 + Math.sin(Date.now() * 0.01) * 0.2;
      });
    }

    this.composer.render();
  }

  public dispose() {
    window.removeEventListener('resize', this.onResize);
    this.renderer.domElement.removeEventListener('click', this.onClick);
    this.renderer.dispose();
  }
}
