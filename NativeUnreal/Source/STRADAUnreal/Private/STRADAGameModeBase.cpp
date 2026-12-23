#include "STRADAGameModeBase.h"

ASTRADAGameModeBase::ASTRADAGameModeBase()
{
    // Keep startup deterministic. The vehicle pawn is assigned after the
    // native vehicle and input assets have been migrated and validated.
    DefaultPawnClass = nullptr;
}
