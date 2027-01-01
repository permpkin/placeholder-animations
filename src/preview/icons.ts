import {
  AlarmClock, Anchor, Angry, Armchair, ArrowDown, ArrowDownUp, ArrowLeft, ArrowRight, ArrowUp, Axe, Backpack, BicepsFlexed, Bike, Blinds, Bomb, Bone, Box, Boxes, BrickWall, Briefcase, Camera, Car, CarFront, ChefHat,
  Cigarette, CircleAlert, CircleParking, CloudLightning, Compass, CornerDownRight, createElement, Crosshair, DoorClosed, DoorOpen, Dumbbell, FileSearch, FlameKindling, Flag, Flashlight, Footprints, Grab, Grid3x3, GripHorizontal, Guitar, Hammer, Hand,
  HandFist, HandHeart, HandHelping, HandMetal, Handshake, Hash, HeartPulse, IdCard, type IconNode, Laugh, LayoutPanelLeft, Link, Lock, MapPin, Martini, Megaphone, MessageCircle, MessageSquareWarning, Mountain, Move, MoveVertical, Music, PackageOpen,
  PanelsTopLeft, Paperclip, Pause, PersonStanding, Play, Plane, Pointer, RefreshCw, Rabbit, Scan, Search, Shield, ShieldHalf, Shirt, ShoppingBasket, ShoppingCart, Siren, Skull, Smile, Speech, Square, Sword, Swords, Target, Toilet,
  Truck, Tv, Users, UserRoundX, VenetianMask, Volleyball, Warehouse, Waves, Weight, Wind, Wine, Wrench, X, Zap, BedDouble, Bandage,
} from "lucide";

/** Pictures for headings by their words, for the parts of the page, and for its buttons. */
const ICONS: Readonly<Record<string, IconNode>> = {
  // Buttons
  Clear: X, Play, Pause, Search,
  // Lines of the timeline
  Body: PersonStanding, Torso: Shirt, Hit: Zap, Physics: Weight,
  // Headings above all
  Attachments: Paperclip, "Upper torso": Shirt, "Lower torso": Footprints, "Full torso": PersonStanding, Group: Users, Situational: MapPin, Reactions: Zap, Tools: Wrench,
  // Toolbar
  Skeleton: Bone, Floor: Square, Grid: Grid3x3, Wireframe: Box,
  // Upper torso
  Weapons: Crosshair, "Hold and aim": Target, "Reload and care": RefreshCw, "Fire and throw": Bomb, Strike: Sword,
  Signals: Flag, Directions: Compass, Numbers: Hash, Orders: Megaphone,
  "Talk and gestures": MessageCircle, "Threats and demands": MessageSquareWarning, Speak: Speech, Gestures: HandMetal,
  Feelings: Smile, Habits: Hand,
  // Lower torso
  "Stand and crouch": ArrowDownUp, "Walk and run": Footprints,
  // Full torso
  Move, "Crawl and roll": GripHorizontal, Swim: Waves, "Fall and slide": ArrowDown,
  Fight: Swords, "Aim lying down": Target, Guns: Crosshair, Knife: Sword, Scout: Shield,
  "Give up": Flag, Surrender: Flag, "Hands up": Hand,
  "Lie and sleep": BedDouble, "Sleep and wake up": AlarmClock, "Curled up": Anchor, "On the ground": ArrowDown,
  Wounded: Bandage, "Free time": Guitar, Exercise: Dumbbell, Dance: Music, Fun: Laugh, Duty: IdCard,
  // Situational
  "Bodies and captives": Skull, Handcuffed: Lock,
  Vehicles: Car, "Boot, bonnet and repairs": Wrench, Car: CarFront, Inside: CircleParking, "Get in and out": DoorOpen, Doors: DoorOpen, "Aim out": Target, "Lean in and out": Move, "Drag out, left door": UserRoundX, "Drag out, right door": UserRoundX, Humvee: Truck,
  Bikes: Bike, Bicycle: Bike, Motorbike: Bike, "Dirt bike": Bike, Cruiser: Bike, Scooter: Bike, "Fall and pick up": ArrowDownUp, Tank: ShieldHalf, "Helicopter and rope": Plane, "Mounted guns": Crosshair, Horse: Rabbit, Skateboard: GripHorizontal,
  Drunk: Wine, "Doors and windows": DoorClosed, "Garage door": Warehouse, "Sliding door": LayoutPanelLeft, "Tilting door": Blinds, Windows: PanelsTopLeft, Door: DoorClosed,
  "Stairs and ladders": MoveVertical, Stairs: CornerDownRight, Escalator: MoveVertical, Ladder: MoveVertical,
  "Walls and fences": BrickWall, Ledge: Grab, Climb: Mountain, "Squeeze and balance": Move, "Against a wall": BrickWall,
  Cover: BrickWall, Corners: CornerDownRight, Crouching: ArrowDown, Standing: PersonStanding,
  "Hiding places": Box, Furniture: Armchair, Table: Armchair, Chair: Armchair, Toilet, Television: Tv, Bed: BedDouble,
  Work: Briefcase, Shop: ShoppingCart, Bar: Martini, Kitchen: ChefHat, Switches: Zap, Animals: Rabbit,
  Things: Backpack, Carry: Grab, Torch: Flashlight, "Eat, drink and smoke": Cigarette, Groceries: ShoppingBasket, Boxes, "Pick up and put down": PackageOpen, Throw: ArrowUp, Mask: VenetianMask, Use: Camera,
  Launcher: Bomb, "Machine gun and mortar": Crosshair, "Mines, wire and sandbags": Bomb, Sport: Volleyball, Baseball: Volleyball, Basketball: Volleyball,
  // Group
  Arrests: Siren, Handcuffs: Link, Captives: Lock, "Stop and search": FileSearch,
  Fights: Swords, Chokes: Angry, Stabs: Sword, Strikes: Hammer, "By hand": HandFist, Bodies: Skull, "On the shoulder": Backpack, Check: Scan, "Carry and drag": Grab, Care: HandHeart, "Make way": ArrowRight, Friends: Handshake,
  // Reactions
  Hits: Zap, Head: Smile, Chest: Shirt, Elsewhere: Zap, Injuries: Bandage, Arm: BicepsFlexed, Leg: Footprints, "Left shoulder": ArrowLeft, "Right shoulder": ArrowRight, "Left leg": Footprints, "Right leg": Footprints, "Shot down": Skull,
  "Near misses": Wind, Front: ArrowDown, Behind: ArrowUp, Left: ArrowLeft, Right: ArrowRight, "Hit by a vehicle": Car, Tasered: CloudLightning, "Blasts, gas and fire": FlameKindling, Startled: CircleAlert, Flinches: HandHelping, Shocks: CircleAlert, Alerted: Siren,
  // Attachments, physics and tools
  "Blades and clubs": Axe, Ragdoll: Bone, Flinch: HeartPulse, Stagger: Move, "Fall and get up": ArrowDownUp, "Hit by a car": CarFront, Push: Pointer,
};

/** The picture for some words, or null without one. It is as large as the text around it, and has its colour. */
export function iconOf(words: string): SVGElement | null {
  const icon = Object.hasOwn(ICONS, words) ? ICONS[words] : null;
  return icon && createElement(icon, { class: "icon", width: "1.15em", height: "1.15em", "aria-hidden": "true" });
}
