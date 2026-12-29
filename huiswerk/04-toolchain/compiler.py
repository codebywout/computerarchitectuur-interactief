#!/usr/bin/env python3
#
# EXERCISE: add support for ``for`` loops to the compiler.
# The BNF grammar at the top of this file has been updated to include
# the new syntax.  The lexer and parser have been extended to handle the
# new tokens and constructs. (New code is marked with "NEW" comments.)
# The objective of this exercise is to implement the code generation 
# for ``for`` loops in the ``gen_stmt`` method of the ``CodeGen`` class
# (see the "TODO" comment in that method).
#

"""A tiny (didactic) C-to-RISC-V compiler.

This module implements a straightforward compiler from a small C subset
to RV32I (+ M multiply/divide) assembly, intended for teaching.  It consists of three phases
that students can trace end-to-end:

    1. **Lexer**  : tokenises the source with a single master regex.
    2. **Parser** : recursive-descent, producing a typed AST.
    3. **Code generator** : lowers the AST directly to RISC-V assembly
       (no IR), using a simple push/pop spill strategy.

Type inference and lvalue validation (``infer_expr_type`` / ``infer_binary_type``
/ ``require_modifiable_lvalue``) are not a separate pass; they are invoked inline
during code generation.

============================================================
BNF GRAMMAR FOR THE TINY-C SUBSET (MATCHING THIS COMPILER)
============================================================

Lexical tokens (produced by the lexer):
    INT        → 'int'
    CHAR       → 'char'
    RETURN     → 'return'
    IF         → 'if'
    ELSE       → 'else'
    WHILE      → 'while'
    FOR        → 'for'
    IDENT      → identifier
    NUMBER     → decimal integer literal
    Symbols:   =  <  +  -  *  /  %  &  (  )  {  }  ,  ;  [  ]

Whitespace and // comments are ignored.

-------------------------
Program structure
-------------------------

<program> ::= { <top-level-declaration> } EOF

<top-level-declaration> ::= <function-definition>
                          | <function-prototype>
                          | <global-variable-declaration>


-------------------------
Types
-------------------------

<type> ::= <base-type> { "*" }

<base-type> ::= "int"
              | "char"


-------------------------
Globals and functions
-------------------------

<global-variable-declaration> ::= <type> IDENT ";"
                              | <type> IDENT "[" NUMBER "]" ";"

<function-prototype> ::= <type> IDENT "(" <parameter-list> ")" ";"

<function-definition> ::= <type> IDENT "(" <parameter-list> ")" <function-body>

<function-body> ::= "{" { <variable-declaration> } { <statement> } "}"

<parameter-list> ::= /* empty */
                   | <parameter> { "," <parameter> }

<parameter> ::= <type> IDENT


-------------------------
Blocks and statements
-------------------------

<block> ::= "{" { <statement> } "}"

<statement> ::= <return-statement>
              | <if-statement>
              | <while-statement>
              | <for-statement>                         # NEW
              | <expression-statement>

<variable-declaration> ::= <type> IDENT ";"

<return-statement> ::= "return" [ <expression> ] ";"

<if-statement> ::= "if" "(" <expression> ")" <block> [ "else" <block> ]

<while-statement> ::= "while" "(" <expression> ")" <block>

<for-statement> ::= "for" "(" <expression> ";" <expression> ";" <expression> ")" <block>   # NEW

<expression-statement> ::= <expression> ";"


-------------------------
Expressions (with precedence)
-------------------------

<expression> ::= <assignment-expression>

<assignment-expression> ::= <relational-expression>
                          | <lvalue> "=" <assignment-expression>

<relational-expression> ::= <additive-expression>
                          | <additive-expression> "<" <additive-expression>

<additive-expression> ::= <multiplicative-expression>
                        | <additive-expression> "+" <multiplicative-expression>
                        | <additive-expression> "-" <multiplicative-expression>

<multiplicative-expression> ::= <unary-expression>
                              | <multiplicative-expression> "*" <unary-expression>
                              | <multiplicative-expression> "/" <unary-expression>
                              | <multiplicative-expression> "%" <unary-expression>

<unary-expression> ::= ( "+" | "-" | "&" | "*" ) <unary-expression>
                     | <postfix-expression>

<postfix-expression> ::= <primary-expression>
                       | <postfix-expression> "(" <argument-list> ")"
                       | <postfix-expression> "[" <expression> "]"

<argument-list> ::= /* empty */
                  | <expression> { "," <expression> }

<primary-expression> ::= NUMBER
                       | IDENT
                       | "(" <expression> ")"


-------------------------
Lvalues (semantic category)
-------------------------

<lvalue> ::= IDENT
           | "*" <expression>

-------------------------
Notes
-------------------------

• Pointer arithmetic is allowed: pointer + int, int + pointer, pointer - int.
• Dereference '*' is both unary operator and lvalue constructor.
• Address-of '&' applies only to lvalues.
• Function calls require the callee to be an IDENT.
• Arrays are supported only as global declarations (no initializers);
    indexing syntax lowers to pointer arithmetic.
• Function prototypes allow forward declarations of external functions.
• No structs.
• No boolean operators (&&, ||) in this subset.
• No standalone blocks as statements except inside if/while/for/function bodies.
• No initializers in declarations; variables must be explicitly assigned.
• Variable declarations are allowed ONLY at the start of function definitions,
  not in nested blocks (if/else/while bodies).
"""

import sys
from pprint import pp # for pretty printing during debugging
import re
from dataclasses import dataclass
from typing import List, Optional, Dict, Tuple


# ============================================================
#  LEXER
# ============================================================

TOKEN_SPEC = [
    ("INT",      r"\bint\b"),
    ("CHAR",     r"\bchar\b"),
    ("RETURN",   r"\breturn\b"),
    ("IF",       r"\bif\b"),
    ("ELSE",     r"\belse\b"),
    ("WHILE",    r"\bwhile\b"),
    ("FOR",      r"\bfor\b"),                   # NEW
    ("IDENT",    r"[A-Za-z_][A-Za-z0-9_]*"),
    ("NUMBER",   r"\d+"),

    ("COMMENT",  r"//[^\n]*"),

    ("LT",       r"<"),
    ("ASSIGN",   r"="),
    ("PLUS",     r"\+"),
    ("MINUS",    r"-"),
    ("MUL",      r"\*"),
    ("DIV",      r"/"),
    ("MOD",      r"%"),
    ("AMP",      r"&"),

    ("LPAREN",   r"\("),
    ("RPAREN",   r"\)"),
    ("LBRACK",   r"\["),
    ("RBRACK",   r"\]"),
    ("LBRACE",   r"\{"),
    ("RBRACE",   r"\}"),
    ("COMMA",    r","),
    ("SEMICOL",  r";"),

    ("SKIP",     r"[ \t\r\n]+"),
]

MASTER_RE = re.compile("|".join(f"(?P<{n}>{p})" for n, p in TOKEN_SPEC))
"""A single compiled regex that matches every token type.

The regex is a union of all patterns in TOKEN_SPEC.  Python's
``re`` engine tries each alternative left-to-right, so keyword
patterns (e.g. ``\\bint\\b``) are listed *before* the generic
IDENT pattern to ensure they take priority."""

@dataclass
class Token:
    """A single lexical token with kind, text, and source position."""
    kind: str
    value: str
    pos: int

def lex(src: str) -> List[Token]:
    """Tokenise *src* into a list of ``Token`` objects.

    Uses the master regex to scan the input left-to-right.
    Whitespace and ``//`` comments are silently discarded.
    A sentinel ``EOF`` token is appended at the end.

    Raises:
        SyntaxError: if any character is not matched by TOKEN_SPEC.
    """
    tokens: List[Token] = []
    last_end = 0
    for m in MASTER_RE.finditer(src):
        if m.start() != last_end:
            bad = src[last_end:m.start()]
            bad_display = bad[:20].replace("\n", "\\n")
            raise SyntaxError(f"Unexpected input at {last_end}: {bad_display!r}")
        kind = m.lastgroup
        val = m.group()
        pos = m.start()
        last_end = m.end()
        if kind in ("SKIP", "COMMENT"):
            continue
        tokens.append(Token(kind, val, pos))
    if last_end != len(src):
        bad = src[last_end:]
        bad_display = bad[:20].replace("\n", "\\n")
        raise SyntaxError(f"Unexpected input at {last_end}: {bad_display!r}")
    tokens.append(Token("EOF", "", len(src)))
    return tokens

# ============================================================
#  TYPES
# ============================================================

@dataclass
class CType:
    """Represents a C type in the Tiny-C subset.

    Attributes:
        kind: ``'int'``, ``'char'``, or ``'ptr'``.
        base: For pointer types, the type being pointed to
              (e.g. ``CType('int')`` for ``int*``).  ``None`` for
              scalar types.
    """
    kind: str
    base: Optional["CType"] = None

    def size(self) -> int:
        if self.kind == "int":
            return 4
        if self.kind == "char":
            return 1
        if self.kind == "ptr":
            return 4
        raise RuntimeError("Unknown type")

    def is_integer(self) -> bool:
        return self.kind in ("int", "char")

    def is_pointer(self) -> bool:
        return self.kind == "ptr"

    def __str__(self):
        if self.kind == "ptr":
            return f"{self.base}*"
        return self.kind

def ptr_to(t: CType) -> CType:
    return CType("ptr", base=t)

INT_TYPE = CType("int")
CHAR_TYPE = CType("char")

# ============================================================
#  AST
# ============================================================

class Expr:
    """Base class for all AST expression nodes."""
    pass

@dataclass
class IntLiteral(Expr):
    """Integer literal (e.g. ``42``, ``0``)."""
    value: int

@dataclass
class VarRef(Expr):
    """Variable reference (e.g. ``x``, ``count``)."""
    name: str

@dataclass
class UnaryOp(Expr):
    """Unary operation: ``-x``, ``&x`` (address-of), ``*p`` (dereference)."""
    op: str   # '-', '&', '*'
    expr: Expr

@dataclass
class BinaryOp(Expr):
    """Binary operation: ``a + b``, ``x * y``, ``i < n``, etc."""
    op: str   # '+', '-', '*', '/', '%', '<'
    left: Expr
    right: Expr


@dataclass
class AssignExpr(Expr):
    """Assignment expression: ``target = value``.

    Note: in C, assignment is an *expression* that yields the
    assigned value, so ``a = b = 0`` is valid.
    """
    target: Expr    # lvalue
    value: Expr     # rvalue

@dataclass
class CallExpr(Expr):
    """Function call: ``name(arg0, arg1, ...)``."""
    name: str
    args: List[Expr]

class Stmt:
    """Base class for all AST statement nodes."""
    pass

@dataclass
class ExprStmt(Stmt):
    """Expression statement: an expression evaluated for its side effects."""
    expr: Expr

@dataclass
class ReturnStmt(Stmt):
    """``return [expr];`` — exits the current function."""
    expr: Optional[Expr]

@dataclass
class IfStmt(Stmt):
    """``if (cond) { ... } [else { ... }]``."""
    cond: Expr
    then_body: List[Stmt]
    else_body: Optional[List[Stmt]]

@dataclass
class WhileStmt(Stmt):
    """``while (cond) { ... }``."""
    cond: Expr
    body: List[Stmt]

# NEW for this exercise: a ``for`` loop statement
@dataclass
class ForStmt(Stmt):
    """``for (init; cond; update) { ... }``."""
    init: Expr
    cond: Expr
    update: Expr
    body: List[Stmt]

@dataclass
class VarDeclStmt(Stmt):
    """Local variable declaration (no initialiser): ``int x;``."""
    ctype: CType
    name: str

@dataclass
class FuncDef:
    """Function definition with body."""
    name: str
    ret_type: CType
    params: List[Tuple[CType, str]]
    body: List[Stmt]

@dataclass
class FuncProto:
    """Forward declaration / external function prototype."""
    name: str
    ret_type: CType
    params: List[Tuple[CType, str]]

@dataclass
class GlobalVar:
    """Global variable or array declaration (uninitialized)."""
    ctype: CType
    name: str
    array_len: Optional[int] = None  # e.g. ``int a[10];``

@dataclass
class Program:
    """Top-level AST node: the entire translation unit."""
    globals: List[GlobalVar]
    prototypes: List[FuncProto]
    functions: List[FuncDef]

# ============================================================
#  PARSER
# ============================================================

class Parser:
    """Recursive-descent parser for the Tiny-C subset.

    Each ``parse_*`` method corresponds to a production in the BNF
    grammar at the top of this file.  The parser consumes a flat
    list of tokens and builds a typed AST.
    """

    def __init__(self, tokens: List[Token], src: Optional[str] = None):
        self.toks = tokens
        self.i = 0
        # The original source text; not needed for parsing, but handy in a
        # debugger: watch `self.src[self.toks[self.i].pos:]` to see the
        # not-yet-parsed remainder of the program.
        self.src = src

    def cur(self) -> Token:
        return self.toks[self.i]

    def match(self, kind: str) -> Token:
        tok = self.cur()
        if tok.kind != kind:
            raise SyntaxError(f"Expected {kind}, got {tok.kind} at {tok.pos}")
        self.i += 1
        return tok

    def accept(self, kind: str) -> Optional[Token]:
        if self.cur().kind == kind:
            return self.match(kind)
        return None

    # ----- top level -----

    def parse_program(self) -> Program:
        """<program> ::= { <top-level-declaration> } EOF

        Every top-level declaration starts with ``<type> IDENT``.
        The next token disambiguates:

        * ``(``  → function definition or prototype
        * ``[``  → global array declaration
        * ``;``  → scalar global variable
        """
        globals_: List[GlobalVar] = []
        protos: List[FuncProto] = []
        funcs: List[FuncDef] = []
        while self.cur().kind != "EOF":
            ctype = self.parse_type()
            name = self.match("IDENT").value
            if self.accept("LPAREN"):
                params = self.parse_param_list()
                # Check if it's a prototype (;) or definition ({)
                if self.accept("SEMICOL"):
                    # Function prototype
                    protos.append(FuncProto(name, ctype, params))
                else:
                    # Function definition
                    body = self.parse_function_body()
                    funcs.append(FuncDef(name, ctype, params, body))
            else:
                # global variable or array declaration
                # optional array declarator: IDENT '[' NUMBER ']' ';'
                if self.accept("LBRACK"):
                    num = self.match("NUMBER")
                    arr_len = int(num.value)
                    self.match("RBRACK")
                    self.match("SEMICOL")
                    globals_.append(GlobalVar(ctype, name, arr_len))
                else:
                    # simple global variable (no initializer)
                    self.match("SEMICOL")
                    globals_.append(GlobalVar(ctype, name, None))
        return Program(globals_, protos, funcs)

    def parse_type(self) -> CType:
        """<type> ::= <base-type> { '*' }"""
        if self.accept("INT"):
            base = INT_TYPE
        elif self.accept("CHAR"):
            base = CHAR_TYPE
        else:
            raise SyntaxError("Expected type")
        # parse zero or more '*'
        t = base
        while self.accept("MUL"):
            t = ptr_to(t)
        return t

    def parse_param_list(self) -> List[Tuple[CType, str]]:
        """<parameter-list> ::= /* empty */ | <parameter> { ',' <parameter> }"""
        params: List[Tuple[CType, str]] = []
        if self.accept("RPAREN"):
            return params
        while True:
            t = self.parse_type()
            name = self.match("IDENT").value
            params.append((t, name))
            if self.accept("RPAREN"):
                break
            self.match("COMMA")
        return params

    def parse_function_body(self) -> List[Stmt]:
        """<function-body> ::= '{' { <variable-declaration> } { <statement> } '}'

        Variable declarations are allowed **only** at the very start
        of a function body (C89 style).  This keeps the compiler's
        stack-frame layout simple: all locals can be allocated in the
        prologue before any executable code runs.
        """
        self.match("LBRACE")
        stmts: List[Stmt] = []
        # Parse all variable declarations first
        while self.cur().kind in ("INT", "CHAR"):
            stmts.append(self.parse_vardecl())
        # Now parse remaining statements (no more declarations allowed)
        while self.cur().kind != "RBRACE":
            tok = self.cur()
            if tok.kind in ("INT", "CHAR"):
                raise SyntaxError(f"Variable declarations must appear at start of function (at {tok.pos})")
            stmts.append(self.parse_stmt())
        self.match("RBRACE")
        return stmts

    def parse_block(self) -> List[Stmt]:
        """<block> ::= '{' { <statement> } '}'

        Used for ``if``/``else``/``while`` bodies.  Unlike
        ``parse_function_body``, no variable declarations are
        permitted here — this avoids having to manage nested scopes
        or mid-function stack growth.
        """
        self.match("LBRACE")
        stmts: List[Stmt] = []
        while self.cur().kind != "RBRACE":
            tok = self.cur()
            if tok.kind in ("INT", "CHAR"):
                raise SyntaxError(f"Variable declarations not allowed in nested blocks (at {tok.pos})")
            stmts.append(self.parse_stmt())
        self.match("RBRACE")
        return stmts

    def parse_stmt(self) -> Stmt:
        """<statement> ::= <return-statement>
                       | <if-statement>
                       | <while-statement>
                       | <for-statement>
                       | <expression-statement>
        """
        tok = self.cur()
        if tok.kind == "RETURN":
            self.match("RETURN")
            if self.cur().kind != "SEMICOL":
                e = self.parse_expr()
            else:
                e = None
            self.match("SEMICOL")
            return ReturnStmt(e)
        if tok.kind == "IF":
            self.match("IF")
            self.match("LPAREN")
            cond = self.parse_expr()
            self.match("RPAREN")
            then_body = self.parse_block()
            else_body = None
            if self.accept("ELSE"):
                else_body = self.parse_block()
            return IfStmt(cond, then_body, else_body)
        if tok.kind == "WHILE":
            self.match("WHILE")
            self.match("LPAREN")
            cond = self.parse_expr()
            self.match("RPAREN")
            body = self.parse_block()
            return WhileStmt(cond, body)
        # NEW for this exercise: parse a ``for`` loop statement
        if tok.kind == "FOR":
            self.match("FOR")
            self.match("LPAREN")
            init = self.parse_expr()
            self.match("SEMICOL")
            cond = self.parse_expr()
            self.match("SEMICOL")
            update = self.parse_expr()
            self.match("RPAREN")
            body = self.parse_block()
            return ForStmt(init, cond, update, body)
        # expression statement
        e = self.parse_expr()
        self.match("SEMICOL")
        return ExprStmt(e)

    def parse_vardecl(self) -> VarDeclStmt:
        """<variable-declaration> ::= <type> IDENT ';'"""
        t = self.parse_type()
        name = self.match("IDENT").value
        self.match("SEMICOL")
        return VarDeclStmt(t, name)

    # ----- expressions (lowest to highest) -----

    def parse_expr(self) -> Expr:
        """<expression> ::= <assignment-expression>

        Assignment is right-associative: ``a = b = 0`` parses as
        ``a = (b = 0)``.
        """
        left = self.parse_rel()
        if self.accept("ASSIGN"):
            val = self.parse_expr()
            return AssignExpr(left, val)
        return left

    def parse_rel(self) -> Expr:
        """<relational-expression> ::= <additive> [ '<' <additive> ]"""
        e = self.parse_add()
        if self.accept("LT"):
            rhs = self.parse_add()
            return BinaryOp("<", e, rhs)
        return e

    def parse_add(self) -> Expr:
        """<additive-expression> ::= <multiplicative> { ('+' | '-') <multiplicative> }"""
        e = self.parse_mul()
        while True:
            if self.accept("PLUS"):
                rhs = self.parse_mul()
                e = BinaryOp("+", e, rhs)
                continue
            if self.accept("MINUS"):
                rhs = self.parse_mul()
                e = BinaryOp("-", e, rhs)
                continue
            break
        return e

    def parse_mul(self) -> Expr:
        """<multiplicative-expression> ::= <unary> { ('*' | '/' | '%') <unary> }"""
        e = self.parse_unary()
        while True:
            if self.accept("MUL"):
                rhs = self.parse_unary()
                e = BinaryOp("*", e, rhs)
            elif self.accept("DIV"):
                rhs = self.parse_unary()
                e = BinaryOp("/", e, rhs)
            elif self.accept("MOD"):
                rhs = self.parse_unary()
                e = BinaryOp("%", e, rhs)
            else:
                break
        return e

    def parse_unary(self) -> Expr:
        """<unary-expression> ::= ( '+' | '-' | '&' | '*' ) <unary> | <postfix>"""
        if self.accept("PLUS"):  # treat unary + same as no-op
            return self.parse_unary()
        if self.accept("MUL"):
            return UnaryOp("*", self.parse_unary())
        if self.accept("AMP"):
            return UnaryOp("&", self.parse_unary())
        if self.accept("MINUS"):
            return UnaryOp("-", self.parse_unary())
        return self.parse_postfix()

    def parse_postfix(self) -> Expr:
        """<postfix-expression> ::= <primary> { '(' <args> ')' | '[' <expr> ']' }

        Array indexing ``e[i]`` is desugared to ``*(e + i)``.
        """
        e = self.parse_primary()
        # postfix operators: function call and indexing
        while True:
            if self.accept("LPAREN"):
                if not isinstance(e, VarRef):
                    raise SyntaxError("Can only call simple function names")
                args: List[Expr] = []
                if self.accept("RPAREN"):
                    e = CallExpr(e.name, args)
                    continue
                while True:
                    args.append(self.parse_expr())
                    if self.accept("RPAREN"):
                        break
                    self.match("COMMA")
                e = CallExpr(e.name, args)
                continue
            if self.accept("LBRACK"):
                # array indexing: translate `e[index]` -> `*(e + index)`
                idx = self.parse_expr()
                self.match("RBRACK")
                e = UnaryOp("*", BinaryOp("+", e, idx))
                continue
            break
        return e

    def parse_primary(self) -> Expr:
        """<primary-expression> ::= NUMBER | IDENT | '(' <expression> ')'"""
        tok = self.cur()
        if tok.kind == "NUMBER":
            self.match("NUMBER")
            return IntLiteral(int(tok.value))
        if tok.kind == "IDENT":
            self.match("IDENT")
            return VarRef(tok.value)
        if tok.kind == "LPAREN":
            self.match("LPAREN")
            e = self.parse_expr()
            self.match("RPAREN")
            return e
        raise SyntaxError(f"Unexpected token {tok.kind} at {tok.pos}")

# ============================================================
#  SYMBOL TABLE / TYPING
# ============================================================

@dataclass
class VarInfo:
    """Metadata for a declared variable (local or global)."""
    ctype: CType
    is_global: bool
    is_array: bool = False
    offset: int = 0  # for locals: positive distance below s0, used as -offset(s0)
    name: Optional[str] = None

@dataclass
class FuncInfo:
    """Metadata for a declared function (return type + parameters)."""
    ret_type: CType
    params: List[Tuple[CType, str]]

class TypeEnv:
    """Global type environment used during type-checking and code generation.

    Holds the types of global variables and known function signatures.
    Local variables are tracked per-function in a separate dict.
    """
    def __init__(self):
        self.globals: Dict[str, VarInfo] = {}
        self.funcs: Dict[str, FuncInfo] = {}


def lookup_var(name: str, env: TypeEnv, local_vars: Dict[str, VarInfo]) -> VarInfo:
    """Look up a variable by name, checking locals first then globals.

    Used by the type-checker (``infer_expr_type`` and friends).
    The ``CodeGen`` class has its own method with the same logic so
    that codegen does not depend on these free functions.
    """
    vi = local_vars.get(name)
    if vi is not None:
        return vi
    vi = env.globals.get(name)
    if vi is not None:
        return vi
    raise RuntimeError(f"Undefined variable '{name}' (not declared in this scope)")


def is_lvalue(e: Expr) -> bool:
    return isinstance(e, VarRef) or (isinstance(e, UnaryOp) and e.op == "*")


def require_lvalue(e: Expr, what: str) -> None:
    if not is_lvalue(e):
        raise RuntimeError(f"{what} requires an lvalue")


def require_modifiable_lvalue(e: Expr, env: TypeEnv, local_vars: Dict[str, VarInfo]) -> None:
    require_lvalue(e, "assignment")
    if isinstance(e, VarRef):
        vi = lookup_var(e.name, env, local_vars)
        if vi.is_array:
            raise RuntimeError("Cannot assign to array variable")

# ============================================================
#  TYPE INFERENCE HELPERS
# ============================================================

def infer_unary_type(op: str, expr_type: CType, expr: Expr) -> CType:
    """Infer result type for unary operations."""
    if op == "&":
        require_lvalue(expr, "address-of")
        return ptr_to(expr_type)
    if op == "*":
        if not expr_type.is_pointer():
            raise RuntimeError("Cannot dereference non-pointer")
        return expr_type.base
    if op == "-":
        if not expr_type.is_integer():
            raise RuntimeError("Unary - on non-integer")
        return expr_type
    raise RuntimeError(f"Unknown unary op {op}")

def infer_binary_type(op: str, left_type: CType, right_type: CType) -> CType:
    """Infer result type for binary operations.
    
    Supported patterns:
        ptr + int  →  ptr      (pointer arithmetic)
        int + ptr  →  ptr      (commutative)
        int + int  →  int      (integer arithmetic)
        ptr - int  →  ptr      (pointer arithmetic)
        int - int  →  int      (subtraction)
        int * int  →  int      (multiplication)
        int / int  →  int      (division)
        int % int  →  int      (modulo)
        int < int  →  int      (comparison, result is 0 or 1)
    """
    if op in ("+", "-"):
        # Pointer arithmetic
        if left_type.is_pointer() and right_type.is_integer():
            return left_type
        if op == "+" and right_type.is_pointer() and left_type.is_integer():
            return right_type
        # Integer arithmetic
        if left_type.is_integer() and right_type.is_integer():
            return INT_TYPE
        raise RuntimeError(f"Type error: cannot apply {op} to {left_type} and {right_type}")
    
    if op == "*":
        if left_type.is_integer() and right_type.is_integer():
            return INT_TYPE
        raise RuntimeError(f"Type error: can only multiply integers, got {left_type} * {right_type}")
    
    if op == "/":
        if left_type.is_integer() and right_type.is_integer():
            return INT_TYPE
        raise RuntimeError(f"Type error: can only divide integers, got {left_type} / {right_type}")
    
    if op == "%":
        if left_type.is_integer() and right_type.is_integer():
            return INT_TYPE
        raise RuntimeError(f"Type error: can only take modulo of integers, got {left_type} % {right_type}")
    
    if op == "<":
        if left_type.is_integer() and right_type.is_integer():
            return INT_TYPE
        raise RuntimeError(f"Type error: comparison requires integers, got {left_type} < {right_type}")
    
    raise RuntimeError(f"Unknown binary op {op}")

# simple expression type inference
def infer_expr_type(e: Expr, env: TypeEnv, local_vars: Dict[str, VarInfo]) -> CType:
    """Infer the C type of an expression.

    Recursively walks the AST, applying the typing rules of the
    Tiny-C subset.  Also validates lvalue/rvalue constraints for
    assignments and the address-of operator.
    """
    if isinstance(e, IntLiteral):
        return INT_TYPE
    if isinstance(e, VarRef):
        vi = lookup_var(e.name, env, local_vars)
        return ptr_to(vi.ctype) if vi.is_array else vi.ctype
    if isinstance(e, UnaryOp):
        expr_type = infer_expr_type(e.expr, env, local_vars)
        return infer_unary_type(e.op, expr_type, e.expr)
    if isinstance(e, BinaryOp):
        left_type = infer_expr_type(e.left, env, local_vars)
        right_type = infer_expr_type(e.right, env, local_vars)
        return infer_binary_type(e.op, left_type, right_type)
    if isinstance(e, AssignExpr):
        require_modifiable_lvalue(e.target, env, local_vars)
        # type check lvalue and value
        lt = infer_expr_type(e.target, env, local_vars)
        rt = infer_expr_type(e.value, env, local_vars)
        # we don't do full C conversion rules; just require same kind or both integer
        if lt.is_pointer():
            if not rt.is_pointer():
                raise RuntimeError("Assigning non-pointer to pointer")
        else:
            if not rt.is_integer():
                raise RuntimeError("Assigning non-integer to integer")
        return lt
    if isinstance(e, CallExpr):
        if e.name not in env.funcs:
            raise RuntimeError(f"Call to unknown function {e.name}")
        finfo = env.funcs[e.name]
        if len(e.args) != len(finfo.params):
            raise RuntimeError("Wrong number of arguments")
        # type check arguments
        for (at, _), arg in zip(finfo.params, e.args):
            arg_t = infer_expr_type(arg, env, local_vars)
            # very loose: allow int/char interchange, require matching pointer types
            if at.is_pointer() != arg_t.is_pointer():
                raise RuntimeError("Pointer/non-pointer mismatch in call")
        return finfo.ret_type
    raise RuntimeError("Unknown expr type for typing")

# ============================================================
#  CODE GENERATION (C -> RV32I)
# ============================================================


class CodeGen:
    """Direct AST-to-RV32I code generator.

    This compiler performs *direct* code generation from the AST to RV32I
    assembly.  The design enforces a clear distinction between:

        • LVALUE expressions → produce an address
        • RVALUE expressions → produce a value in a register

    The backend uses a simple spill-on-stack strategy for expression
    temporaries: subexpressions are evaluated into a single canonical
    temporary register ``t0``. When a sibling value must be preserved across
    evaluation, the compiler emits a push (``addi sp, sp, -4; sw t0, 0(sp)``)
    and later pops it into ``t1``. This keeps register usage predictable and
    avoids special-purpose temporaries. (One exception: ``scale_and_add`` also
    uses ``t2`` for non-power-of-two element sizes.)

    The backend follows the standard RISC-V calling convention (RV32I):

        • a0-a7  : argument registers (also return value in a0)
        • ra     : return address
        • s0     : frame pointer
        • sp     : stack pointer
        • t0-t6  : temporaries (caller-saved)

    Stack Frame Layout (per function)::

        high addresses
            +--------------------+
            | saved ra           |  (fp - 4)
            | saved s0           |  (fp - 8)
            | parameters         |  (negative offsets from s0)
            | local variables    |  (also negative offsets)
            +--------------------+
        low addresses

    All locals and parameters receive fixed offsets from s0.
    Types determine slot size: int = 4 bytes, char = 1 byte, pointer = 4 bytes.

    **Lvalue codegen** (``gen_lvalue``)
        Computes an address into ``t0`` and returns the type of the
        object at that address.  Supported lvalues: ``IDENT`` (local
        or global) and ``*expr`` (pointer dereference).  The lvalue
        phase *never* loads memory — it only computes addresses.

    **Rvalue codegen** (``gen_expr_r``)
        Evaluates an expression into a named destination register.
        Key cases:

        • Literal → ``li``
        • Variable → load from stack / global slot
        • ``&expr`` → compute lvalue address
        • ``*expr`` → compute lvalue address, then load
        • ``a + b``, ``a - b`` → integer or pointer arithmetic
        • ``a * b``, ``a / b``, ``a % b`` → integer arithmetic
        • ``a < b`` → ``slt``
        • ``target = value`` → store, result is stored value
        • ``f(args)`` → calling convention (a0-a7, return in a0)

    **Statement codegen** (``gen_stmt``)
        Expression statements, ``return``, ``if``/``else``, ``while``.

    **Prologue / Epilogue**
        Standard frame setup: save ra/s0, set frame pointer, copy
        incoming arguments to stack slots.  Epilogue restores and
        returns.
    """

    def __init__(self, prog: Program):
        self.prog = prog
        self.env = TypeEnv()
        self.asm: List[str] = []
        self.label_counter = 0

        # for current function
        self.current_func: Optional[FuncDef] = None
        self.locals: Dict[str, VarInfo] = {}
        self.stack_size: int = 0

    # ----- utilities -----

    def emit(self, s: str, comment: str = "") -> None:
        if comment:
            # Pad instruction to align comments
            padded = s.ljust(30)
            self.asm.append(f"{padded}# {comment}")
        else:
            self.asm.append(s)

    def new_label(self, base: str) -> str:
        l = f"{base}_{self.label_counter}"
        self.label_counter += 1
        return l

    def push(self, reg: str) -> None:
        self.emit("    addi sp, sp, -4", "push: allocate stack space")
        self.emit(f"    sw {reg}, 0(sp)", f"push: save {reg}")

    def pop(self, reg: str) -> None:
        self.emit(f"    lw {reg}, 0(sp)", f"pop: restore {reg}")
        self.emit("    addi sp, sp, 4", "pop: deallocate stack space")

    def emit_epilogue_and_ret(self) -> None:
        self.emit(f"    lw ra, {self.stack_size - 4}(sp)", "epilogue: restore return address")
        self.emit(f"    lw s0, {self.stack_size - 8}(sp)", "epilogue: restore frame pointer")
        self.emit(f"    addi sp, sp, {self.stack_size}", "epilogue: deallocate stack frame")
        self.emit("    ret", "return to caller")

    def lookup_var(self, name: str) -> VarInfo:
        vi = self.locals.get(name)
        if vi is not None:
            return vi
        vi = self.env.globals.get(name)
        if vi is not None:
            return vi
        raise RuntimeError(f"Undefined variable '{name}' (not in current scope)")

    def emit_load(self, dst: str, addr_reg: str, ctype: CType) -> None:
        # NOTE: this didactic compiler sign-extends char loads with `lb`. The
        # RISC-V psABI treats plain `char` as unsigned, which would use `lbu`.
        if ctype.size() == 1:
            self.emit(f"    lb {dst}, 0({addr_reg})", f"load byte from address in {addr_reg}")
        else:
            self.emit(f"    lw {dst}, 0({addr_reg})", f"load word from address in {addr_reg}")

    def emit_store(self, src: str, addr_reg: str, ctype: CType) -> None:
        if ctype.size() == 1:
            self.emit(f"    sb {src}, 0({addr_reg})", f"store byte to address in {addr_reg}")
        else:
            self.emit(f"    sw {src}, 0({addr_reg})", f"store word to address in {addr_reg}")

    def store_to_stack_slot(self, reg: str, offset: int, ctype: CType) -> None:
        """Store register to stack slot at s0-offset."""
        if ctype.size() == 1:
            self.emit(f"    sb {reg}, -{offset}(s0)", f"store byte to stack slot at fp-{offset}")
        else:
            self.emit(f"    sw {reg}, -{offset}(s0)", f"store word to stack slot at fp-{offset}")

    def load_from_stack_slot(self, reg: str, offset: int, ctype: CType) -> None:
        """Load from stack slot at s0-offset into register."""
        if ctype.size() == 1:
            self.emit(f"    lb {reg}, -{offset}(s0)", f"load byte from stack slot at fp-{offset}")
        else:
            self.emit(f"    lw {reg}, -{offset}(s0)", f"load word from stack slot at fp-{offset}")

    # ----- high-level entry -----

    def generate(self) -> str:
        # collect global variables and functions (types)
        for g in self.prog.globals:
            if g.array_len is not None:
                # Keep declared element type; infer_expr_type applies array-to-pointer decay.
                self.env.globals[g.name] = VarInfo(g.ctype, is_global=True, is_array=True, name=g.name)
            else:
                self.env.globals[g.name] = VarInfo(g.ctype, is_global=True, name=g.name)
        
        # Collect function prototypes
        for proto in self.prog.prototypes:
            self.env.funcs[proto.name] = FuncInfo(proto.ret_type, proto.params)
        
        # Collect function definitions
        for f in self.prog.functions:
            self.env.funcs[f.name] = FuncInfo(f.ret_type, f.params)

        # emit globals (all uninitialized)
        self.emit(".data")
        for g in self.prog.globals:
            # array declaration
            if g.array_len is not None:
                elem_size = g.ctype.size()
                total = elem_size * g.array_len
                self.emit(f"{g.name}: .zero {total}")
            else:
                # scalar variable (uninitialized)
                size = g.ctype.size()
                self.emit(f"{g.name}: .zero {size}")
        self.emit("")

        # emit text
        self.emit(".text")
        # Emit .extern directives for prototyped functions (not defined in this file)
        defined_funcs = {f.name for f in self.prog.functions}
        for proto in self.prog.prototypes:
            if proto.name not in defined_funcs:
                self.emit(f".extern {proto.name}")
        for f in self.prog.functions:
            self.gen_function(f)
        return "\n".join(self.asm)

    # ----- function codegen -----

    def gen_function(self, f: FuncDef):
        """Generate function with standard RISC-V stack frame.
        
        Stack layout (growing downward toward lower addresses):
        
            High addresses
                +------------------+
                | saved ra         | ← fp-4  (return address)
                | saved s0         | ← fp-8  (old frame pointer)
                | param 0          | ← first parameter slot
                | param 1          | ← second parameter slot
                | ...              |
                | local 0          | ← first local variable
                | local 1          | ← second local variable
                +------------------+ ← sp (stack pointer)
            Low addresses
        
        All parameters and locals are accessed via negative offset from s0 (fp).
        Incoming arguments a0-a7 are copied to their stack slots in the prologue.
        """
        self.current_func = f
        self.locals = {}

        # assign stack slots: we give each local and each parameter a slot
        # layout (high addresses): [saved ra][saved s0][params...][locals...]
        offset = 0
        # space for saved ra and s0
        offset += 8

        # parameters
        for t, name in f.params:
            if name in self.locals:
                raise RuntimeError(f"Duplicate parameter '{name}' in function '{f.name}'")
            vi = VarInfo(t, is_global=False, name=name)
            # Align each slot to its own size so word loads/stores stay aligned
            # (RV32I does not guarantee misaligned lw/sw); char slots (size 1) are unaffected.
            offset = (offset + t.size() - 1) & ~(t.size() - 1)
            offset += t.size()
            vi.offset = offset
            self.locals[name] = vi

        # locals
        for stmt in f.body:
            if isinstance(stmt, VarDeclStmt):
                if stmt.name in self.locals:
                    raise RuntimeError(f"Duplicate declaration of '{stmt.name}' in function '{f.name}'")
                t = stmt.ctype
                vi = VarInfo(t, is_global=False, name=stmt.name)
                # Align each slot to its own size so word loads/stores stay aligned
                # (RV32I does not guarantee misaligned lw/sw); char slots (size 1) are unaffected.
                offset = (offset + t.size() - 1) & ~(t.size() - 1)
                offset += t.size()
                vi.offset = offset
                self.locals[stmt.name] = vi

        # Round up to 16 bytes for stack alignment (RISC-V ABI requirement).
        # NOTE: this only aligns the frame at function entry/exit. Mid-expression
        # spills (push/pop of temporaries) move sp by 4 bytes at a time, so sp is
        # not guaranteed to be 16-byte aligned at every instant during a function.
        self.stack_size = (offset + 15) // 16 * 16

        # make function symbol global so linkers can see it
        self.emit(f".global {f.name}")
        self.emit(f"{f.name}:")
        # prologue
        self.emit(f"    addi sp, sp, -{self.stack_size}", "prologue: allocate stack frame")
        self.emit(f"    sw ra, {self.stack_size - 4}(sp)", "prologue: save return address")
        self.emit(f"    sw s0, {self.stack_size - 8}(sp)", "prologue: save frame pointer")
        self.emit(f"    addi s0, sp, {self.stack_size}", "prologue: set new frame pointer")

        # move incoming args from a0.. to stack slots
        if len(f.params) > 8:
            raise RuntimeError("More than 8 params not supported (no stack args)")
        for i, (t, name) in enumerate(f.params):
            reg = f"a{i}"
            vi = self.locals[name]
            self.store_reg_to_var(reg, vi)

        # generate function body (skip VarDeclStmt, they're just declarations)
        for stmt in f.body:
            if isinstance(stmt, VarDeclStmt):
                continue
            self.gen_stmt(stmt)

        # default return 0 if none
        self.emit("    li a0, 0", "default return value: 0")
        self.emit_epilogue_and_ret()
        self.emit("")

    # ----- statement codegen -----

    def gen_stmt(self, s: Stmt):
        if isinstance(s, ExprStmt):
            self.gen_expr_r(s.expr, "t0")
        elif isinstance(s, ReturnStmt):
            if s.expr is not None:
                self.gen_expr_r(s.expr, "a0")
            else:
                self.emit("    li a0, 0")
            # epilogue
            self.emit_epilogue_and_ret()
        elif isinstance(s, IfStmt):
            l_else = self.new_label("else")
            l_end = self.new_label("ifend")
            self.gen_expr_r(s.cond, "t0")
            self.emit(f"    beq t0, x0, {l_else}", "if: branch to else if condition is false")
            for stmt in s.then_body:
                self.gen_stmt(stmt)
            self.emit(f"    j {l_end}", "if: skip else block")
            self.emit(f"{l_else}:")
            if s.else_body is not None:
                for stmt in s.else_body:
                    self.gen_stmt(stmt)
            self.emit(f"{l_end}:")
        elif isinstance(s, WhileStmt):
            l_cond = self.new_label("while_cond")
            l_end = self.new_label("while_end")
            self.emit(f"{l_cond}:")
            self.gen_expr_r(s.cond, "t0")
            self.emit(f"    beq t0, x0, {l_end}", "while: exit loop if condition is false")
            for stmt in s.body:
                self.gen_stmt(stmt)
            self.emit(f"    j {l_cond}", "while: jump back to condition check")
            self.emit(f"{l_end}:")
        elif isinstance(s, ForStmt):
            # TODO: implement codegen for ForStmt
            # Generate only instructions the toy assembler supports: mirror the
            # while-loop pattern above (slt + beq); do not emit blt/bge/bne.
            assert False, "ForStmt codegen not implemented yet"
        else:
            raise RuntimeError(f"Unknown stmt type {type(s)}")

    # ========================================================
    #  LVALUES vs RVALUES
    # ========================================================
    # lvalue codegen computes an address + type
    # rvalue codegen loads the value into a register

    # ----- lvalue helpers -----

    def gen_lvalue(self, e: Expr) -> CType:
        """Compute the address of an lvalue expression into t0.
        
        Args:
            e: Expression that must be an lvalue (variable or dereference)
        
        Returns:
            type_of_pointed_value (address is always in t0)
            
        Example:
            For `int x`, returns int_type (address in t0)
            For `int *p; *p`, returns int_type (address in t0)
        
        Note: For arrays, the address points to the first element and the
        type is pointer-to-element (array-to-pointer decay).
        
        The address is always computed into t0, the canonical temporary
        register used throughout the compiler's spill strategy.
        """
        if isinstance(e, VarRef):
            # local or global variable
            if e.name in self.locals:
                vi = self.locals[e.name]
                # address = s0 - offset
                self.emit(f"    addi t0, s0, -{vi.offset}", f"address of local variable '{e.name}'")
                return vi.ctype
            if e.name in self.env.globals:
                vi = self.env.globals[e.name]
                self.emit(f"    la t0, {e.name}", f"address of global variable '{e.name}'")
                # For arrays, the lvalue address is usable (e.g., in &a), but the object
                # type is approximated as pointer-to-element for simplicity.
                return ptr_to(vi.ctype) if vi.is_array else vi.ctype
            raise RuntimeError(f"Unknown variable {e.name}")

        if isinstance(e, UnaryOp) and e.op == "*":
            # pointer dereference: rvalue of inner gives address
            self.gen_expr_r(e.expr, "t0")
            # type is *inner_type
            inner_t = infer_expr_type(e.expr, self.env, self.locals)
            if not inner_t.is_pointer():
                raise RuntimeError("Cannot dereference non-pointer")
            return inner_t.base

        raise RuntimeError("Not an lvalue expression")

    def store_reg_to_var(self, reg: str, vi: VarInfo):
        if vi.is_global:
            # Arrays are not assignable.
            if vi.is_array:
                raise RuntimeError("Cannot assign to array variable")
            # compute address into t0 and store
            self.emit(f"    la t0, {vi.name}", f"address of global '{vi.name}'")
            self.emit_store(reg, "t0", vi.ctype)
        else:
            self.store_to_stack_slot(reg, vi.offset, vi.ctype)

    def load_var_to_reg(self, reg: str, vi: VarInfo):
        if vi.is_global:
            # If global is an array, return its address (array decays to pointer).
            if vi.is_array:
                self.emit(f"    la {reg}, {vi.name}", f"address of global array '{vi.name}'")
                return
            # compute address into t0 and load
            self.emit(f"    la t0, {vi.name}", f"address of global '{vi.name}'")
            self.emit_load(reg, "t0", vi.ctype)
        else:
            self.load_from_stack_slot(reg, vi.offset, vi.ctype)

    # ----- binary operation helpers -----

    def scale_and_add(self, op: str, scale: int, value_reg: str, base_reg: str, dst: str):
        """Scale value_reg by scale, optionally negate, add to base_reg.

        Example: ptr + 3 where ptr points to int (4 bytes)
            value_reg = 3, scale = 4, base_reg = ptr_address
            → value_reg = 12, result = ptr_address + 12

        Clobbers t0 (used as the address scratch) and, when scale is not a power
        of two, t2 (used to hold the element size for the multiply).
        """
        if scale != 1:
            # Check if scale is a power of 2 for shift optimization
            if scale > 0 and (scale & (scale - 1)) == 0:
                # scale is a power of 2, use shift instead of multiplication
                shift_amount = (scale - 1).bit_length()
                self.emit(f"    slli {value_reg}, {value_reg}, {shift_amount}", f"pointer arithmetic: scale by {scale} (shift left {shift_amount})")
            else:
                # Not a power of 2, use multiplication
                self.emit(f"    li t2, {scale}", f"pointer arithmetic: element size = {scale}")
                self.emit(f"    mul {value_reg}, {value_reg}, t2", "pointer arithmetic: scale index")
        if op == "-":
            self.emit(f"    neg {value_reg}, {value_reg}", "pointer arithmetic: negate for subtraction")
        self.emit(f"    add t0, {base_reg}, {value_reg}", "pointer arithmetic: compute address")
        if dst != "t0":
            self.emit(f"    mv {dst}, t0")

    def gen_additive_op(self, op: str, lt: CType, rt: CType, dst: str):
        """Generate +/- with pointer arithmetic support.
        Expects left operand in t1, right operand in t0.
        """
        # Pointer + int or int + pointer
        if lt.is_pointer() and rt.is_integer():
            self.scale_and_add(op, lt.base.size(), "t0", "t1", dst)
        elif op == "+" and rt.is_pointer() and lt.is_integer():
            self.scale_and_add(op, rt.base.size(), "t1", "t0", dst)
        else:
            # Integer arithmetic
            if op == "-":
                self.emit("    neg t0, t0", f"integer subtraction: negate right operand")
            self.emit("    add t0, t1, t0", f"integer {op}: compute result")
            if dst != "t0":
                self.emit(f"    mv {dst}, t0")

    def gen_multiply(self, dst: str):
        """Generate integer multiplication.
        Expects operands in t1 and t0.
        """
        self.emit("    mul t0, t1, t0", "multiply: t1 * t0")
        if dst != "t0":
            self.emit(f"    mv {dst}, t0")

    def gen_divide(self, dst: str):
        """Generate integer division.
        Expects operands in t1 and t0.
        """
        self.emit("    div t0, t1, t0", "divide: t1 / t0")
        if dst != "t0":
            self.emit(f"    mv {dst}, t0")

    def gen_modulo(self, dst: str):
        """Generate integer modulo.
        Expects operands in t1 and t0.
        """
        self.emit("    rem t0, t1, t0", "modulo: t1 % t0")
        if dst != "t0":
            self.emit(f"    mv {dst}, t0")

    def gen_compare(self, dst: str):
        """Generate less-than comparison.
        Expects left in t1, right in t0.
        """
        self.emit("    slt t0, t1, t0", "compare: set t0 = (t1 < t0)")
        if dst != "t0":
            self.emit(f"    mv {dst}, t0")

    def gen_binary_op(self, e: BinaryOp, dst: str):
        """Generate code for binary operations.
        
        Spill strategy: evaluate left into t0, push to stack,
        evaluate right into t0, pop left into t1.
        This ensures predictable register usage without complex allocation.
        
        Result: left operand in t1, right operand in t0.
        """
        lt = infer_expr_type(e.left, self.env, self.locals)
        rt = infer_expr_type(e.right, self.env, self.locals)
        infer_binary_type(e.op, lt, rt)  # validate operand/type combination (raises on ill-typed ops)

        # Evaluate left -> t0, push, evaluate right -> t0, pop to t1
        self.gen_expr_r(e.left, "t0")
        self.push("t0")
        self.gen_expr_r(e.right, "t0")
        self.pop("t1")
        # Now: left in t1, right in t0
        
        if e.op in ("+", "-"):
            self.gen_additive_op(e.op, lt, rt, dst)
        elif e.op == "*":
            self.gen_multiply(dst)
        elif e.op == "/":
            self.gen_divide(dst)
        elif e.op == "%":
            self.gen_modulo(dst)
        elif e.op == "<":
            self.gen_compare(dst)
        else:
            raise RuntimeError(f"Unknown binary op {e.op}")

    # ----- rvalue codegen -----

    # ----- expression handler methods -----

    def gen_int_literal(self, e: IntLiteral, dst: str):
        """Generate code for integer literal."""
        self.emit(f"    li {dst}, {e.value}", f"load constant {e.value}")

    def gen_var_ref(self, e: VarRef, dst: str):
        """Generate code for variable reference."""
        vi = self.lookup_var(e.name)
        self.load_var_to_reg(dst, vi)

    def gen_unary_op(self, e: UnaryOp, dst: str):
        """Generate code for unary operations."""
        if e.op == "&":
            # compute address into canonical t0
            self.gen_lvalue(e.expr)
            if dst != "t0":
                self.emit(f"    mv {dst}, t0", "address-of: move address to destination")
        elif e.op == "*":
            # compute address into canonical t0
            t = self.gen_lvalue(e)
            self.emit_load(dst, "t0", t)
        elif e.op == "-":
            self.gen_expr_r(e.expr, dst)
            self.emit(f"    neg {dst}, {dst}", "unary minus: negate value")
        else:
            raise RuntimeError(f"Unknown unary op {e.op}")

    def gen_assign(self, e: AssignExpr, dst: str):
        """Generate code for assignment expression.
        
        Spill strategy: evaluate rvalue into t0, push to stack,
        compute lvalue address into t0, pop value into t1, store.
        The result of the assignment expression is the value left in t1 (the
        full RHS).  Note: for char targets the memory store is a byte (sb) while
        t1 keeps all 32 bits, so the stored byte and the expression value can
        differ, e.g. x = (c = 300) yields 300 rather than the truncated 44 — a
        known simplification of this didactic compiler.
        """
        require_modifiable_lvalue(e.target, self.env, self.locals)
        # Evaluate value into t0, push it, compute lvalue address,
        # pop into t1 and store. This uses the stack-spill strategy
        # consistently for subexpression temporaries.
        self.gen_expr_r(e.value, "t0")
        self.push("t0")
        # compute address into canonical t0 and get its type
        t = self.gen_lvalue(e.target)
        self.pop("t1")
        self.emit_store("t1", "t0", t)
        if dst != "t1":
            self.emit(f"    mv {dst}, t1", "assignment: move result to destination")

    def gen_call(self, e: CallExpr, dst: str):
        """Generate function call following RISC-V calling convention.

        Convention:
            - Arguments passed in a0-a7 (up to 8 args)
            - Return value in a0
            - Caller-saved: a0-a7, t0-t6
            - Callee-saved: s0-s11

        Argument evaluation strategy:
            - Evaluate each argument into the canonical temporary `t0` and
              push it on the stack.
            - After all arguments are evaluated, pop them into
              `a{n-1}..a0` in reverse order so that `a0` receives the
              first (leftmost) argument.
            - Emit `call <name>` and move `a0` to the destination if
              needed.

        Rationale:
            Mirrors the compiler's spill strategy for binary ops
            (see ``gen_binary_op``).

        Notes:
            - Limited to 8 arguments (a0..a7).
            - Preserves the RISC-V calling convention at the call boundary.
        """
        if e.name not in self.env.funcs:
            raise RuntimeError(f"Unknown function {e.name}")
        finfo = self.env.funcs[e.name]
        if len(e.args) > 8:
            raise RuntimeError("More than 8 args not supported")
        if len(e.args) != len(finfo.params):
            raise RuntimeError("Wrong arg count")

        # Evaluate each arg into t0 then push.
        for i, arg in enumerate(e.args):
            self.gen_expr_r(arg, "t0")
            self.push("t0")

        # Pop into argument registers in reverse order.
        for i in range(len(e.args) - 1, -1, -1):
            self.pop(f"a{i}")

        self.emit(f"    call {e.name}", f"call function '{e.name}'")
        if dst != "a0":
            self.emit(f"    mv {dst}, a0", "move return value to destination")

    def gen_expr_r(self, e: Expr, dst: str):
        """Evaluate expression as rvalue into register dst.
        
        Spill Strategy (Didactic Simplification):
        ─────────────────────────────────────────
        Instead of complex register allocation, this compiler uses a
        predictable push/pop strategy:
        
        1. Evaluate first subexpression into t0
        2. Push t0 to stack if needed for sibling evaluation
        3. Evaluate second subexpression into t0
        4. Pop saved value into t1
        5. Combine results from t1 and t0
        
        This approach trades some runtime efficiency for implementation
        simplicity and predictability—ideal for teaching.
        
        Register usage: t0 (primary temp), t1 (secondary for spilled values)
        """
        # Dispatch to a handler based on AST node type.
        # (Equivalent to a chain of ``if isinstance(e, ...)`` checks,
        # but more compact once you have many node types.)
        expr_handlers = {
            IntLiteral: self.gen_int_literal,
            VarRef: self.gen_var_ref,
            UnaryOp: self.gen_unary_op,
            BinaryOp: self.gen_binary_op,
            AssignExpr: self.gen_assign,
            CallExpr: self.gen_call,
        }
        
        handler = expr_handlers.get(type(e))
        if handler:
            handler(e, dst)
        else:
            raise RuntimeError(f"Unhandled expr type {type(e)}")

# ============================================================
#  MAIN
# ============================================================

def compile(src: str) -> str:
    toks = lex(src)
    parser = Parser(toks, src)
    prog = parser.parse_program()

    cg = CodeGen(prog)
    asm = cg.generate()
    return asm
