#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "STRADAGameModeBase.generated.h"

/**
 * Native STRADA game-mode entry point.
 * World, vehicle, input and UI systems will be added in separate modules
 * so the existing browser game remains independent.
 */
UCLASS()
class STRADAUNREAL_API ASTRADAGameModeBase : public AGameModeBase
{
    GENERATED_BODY()

public:
    ASTRADAGameModeBase();
};
