import { Canvas } from "@react-three/fiber";
import { FaArrowDown } from "react-icons/fa";
import * as THREE from "three";
import { BubbleTitle } from "../components/three/BubbleTitle";
import { Fishtank } from "../components/three/Fishtank";
import { TankLights } from "../components/three/TankLights";
import { TankWater } from "../components/three/TankWater";

export const HomeView = () => {
  return (
    <div className="home-view">
      <Canvas
        camera={{ position: [0, 0.2, 0.507], rotation: [0, 0, 0] }}
        className="!fixed !inset-0 !z-0"
        gl={{ toneMapping: THREE.NeutralToneMapping }}
        shadows="soft"
      >
        <TankLights />
        <Fishtank position={[0, 0, 0]} scale={1} />
        <TankWater />
        <BubbleTitle />
      </Canvas>
      <div className="flex h-[200vh] justify-center text-white">
        <h1 className="invisible z-10 mt-50 text-5xl font-bold text-cyan-300">Ben's Aquarium</h1>
      </div>
      <div className="flex flex-row items-center justify-center bg-gray-800 py-16 text-white">
        <div className="mr-16">
          <img
            alt="Aquarium"
            className="rounded-2xl"
            src="https://images.unsplash.com/photo-1617196038825-1f8e7c3b9f6e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80"
          />
        </div>
        <div className="container mx-auto mr-12 rounded-2xl bg-gray-900 p-16 text-white">
          <h2 className="mb-4 text-2xl font-bold text-cyan-300">About Us</h2>
          <p className="mb-5 px-10 py-5 text-lg">
            Ben's Aquarium is a family-owned business dedicated to providing the best aquatic experience for our customers. We offer a wide
            variety of fish, plants, and aquarium supplies to help you create your perfect underwater world.
          </p>
          <p className="px-10 py-5 text-lg">
            Our knowledgeable staff is always ready to assist you with any questions or concerns you may have. Visit us today and explore
            the wonders of the aquatic world!
          </p>
        </div>
      </div>
      <div className="bg-gray-800 py-16">
        <h1 className="mb-4 text-center text-2xl font-bold text-cyan-300">Our Services</h1>
        <div className="flex w-full flex-row items-center justify-center gap-24 py-16 text-white">
          <div>
            <img
              alt="Aquarium Service"
              className="rounded-2xl"
              src="https://images.unsplash.com/photo-1617196038825-1f8e7c3b9f6e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80"
            />
            <p className="text-center text-lg">Aquarium Setup</p>
          </div>
          <div>
            <img
              alt="Aquarium Service"
              className="rounded-2xl"
              src="https://images.unsplash.com/photo-1617196038825-1f8e7c3b9f6e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80"
            />
            <p className="text-center text-lg">Aquarium Maintenance</p>
          </div>
          <div>
            <img
              alt="Aquarium Service"
              className="rounded-2xl"
              src="https://images.unsplash.com/photo-1617196038825-1f8e7c3b9f6e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80"
            />
            <p className="text-center text-lg">Aquarium Consultation</p>
          </div>
          <div>
            <img
              alt="Aquarium Service"
              className="rounded-2xl"
              src="https://images.unsplash.com/photo-1617196038825-1f8e7c3b9f6e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80"
            />
            <p className="text-center text-lg">Aquarium Supplies</p>
          </div>
          <div></div>
        </div>
      </div>
      <div className="grid grid-cols-[auto_auto] items-center bg-gray-800 px-4 pb-20 sm:px-8 lg:px-12">
        <div className="container mx-auto rounded-2xl bg-gray-900 pt-16 pb-8 text-white">
          <h1 className="mb-4 text-center text-2xl font-bold text-cyan-300">Customer Testimonials</h1>
          <div className="grid grid-cols-[auto_auto] grid-rows-[auto] items-center justify-center gap-10 p-16 text-white">
            <div className="rounded-2xl bg-gray-800 p-8">
              <p className="mb-4 text-lg">
                "Ben's Aquarium has been a fantastic resource for all my aquarium needs. The staff is knowledgeable and always willing to
                help."
              </p>
              <p className="text-right font-bold">- John Doe</p>
            </div>
            <div className="rounded-2xl bg-gray-800 p-8">
              <p className="mb-4 text-lg">
                "I love the variety of fish and plants available at Ben's Aquarium. They have everything I need to create my dream
                aquarium."
              </p>
              <p className="text-right font-bold">- Jane Smith</p>
            </div>
            <div className="rounded-2xl bg-gray-800 p-8">
              <p className="mb-4 text-lg">
                "Ben's Aquarium has been a fantastic resource for all my aquarium needs. The staff is knowledgeable and always willing to
                help."
              </p>
              <p className="text-right font-bold">- John Doe</p>
            </div>
            <div className="rounded-2xl bg-gray-800 p-8">
              <p className="mb-4 text-lg">
                "I love the variety of fish and plants available at Ben's Aquarium. They have everything I need to create my dream
                aquarium."
              </p>
              <p className="text-right font-bold">- Jane Smith</p>
            </div>
          </div>
        </div>
        <div className="mr-16">
          <img
            alt="Aquarium"
            className="rounded-2xl"
            src="https://images.unsplash.com/photo-1617196038825-1f8e7c3b9f6e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80"
          />
        </div>
        <div className="col-span-2 mt-12 flex flex-col items-center justify-center gap-4">
          <p className="text-lg font-bold">Scroll to see product model!</p>
          <FaArrowDown className="mx-auto text-2xl" />
        </div>
      </div>
    </div>
  );
};
