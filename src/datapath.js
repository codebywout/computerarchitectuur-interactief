/* Stuursignalen van de single-cycle processor, per soort instructie. De tekening staat in src/m5/00-hulp.js (padfiguur). */
const Datapath = {
  CTL: {
    R: { ALUOp: '10', RegWrite: 1, ALUSrc: 0, memToReg: 0, Branch: 0, MemWrite: 0 }, lw: { ALUOp: '00', RegWrite: 1, ALUSrc: 1, memToReg: 1, Branch: 0, MemWrite: 0 },
    sw: { ALUOp: '00', RegWrite: 0, ALUSrc: 1, memToReg: 0, Branch: 0, MemWrite: 1 }, beq: { ALUOp: '01', RegWrite: 0, ALUSrc: 0, memToReg: 0, Branch: 1, MemWrite: 0 },
  },
};
