"""Companion selection is authorized by server-side lesson completions."""
from fastapi import APIRouter,Depends
from pydantic import BaseModel,Field,ConfigDict
from app.dependencies import learner
from app.learning_store import store
from app.repositories.companions import CompanionRepository

router=APIRouter(prefix="/companions",tags=["companions"])
class Selection(BaseModel):
    model_config=ConfigDict(extra="forbid")
    companion_id:str=Field(min_length=1,max_length=40)
class StorySeen(BaseModel):
    model_config=ConfigDict(extra="forbid")
    story_id:str=Field(min_length=1,max_length=60)

@router.get("")
def get_companions(who:str=Depends(learner)):
    return CompanionRepository(store).snapshot(who)

@router.post("/select")
def select_companion(body:Selection,who:str=Depends(learner)):
    return CompanionRepository(store).select(who,body.companion_id)

@router.post("/stories")
def acknowledge_story(body:StorySeen,who:str=Depends(learner)):
    return CompanionRepository(store).acknowledge(who,body.story_id)
