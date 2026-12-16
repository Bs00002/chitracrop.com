"""
FREE Chitra AI Open-Weight Model Fine-Tuning Script (Zero API Keys Required)
Run on Google Colab Free T4 GPU (15GB VRAM) or any local CUDA GPU.

Steps in Google Colab:
1. Runtime -> Change runtime type -> T4 GPU (Free)
2. Upload `backend/training_data/chitra_ai_train.jsonl`
3. Install dependencies:
   !pip install -q "unsloth[colab-new] @ git+https://github.com/unslothai/unsloth.git"
   !pip install -q --no-deps trl peft accelerate bitsandbytes
4. Run this script to fine-tune Qwen2.5-3B-Instruct (Apache 2.0, strong EN/HI/GU support)
   and export a GGUF file ready for Ollama (`ollama create chitra-ai -f Modelfile`).
"""

from datasets import load_dataset
from trl import SFTTrainer
from transformers import TrainingArguments
from unsloth import FastLanguageModel

MODEL_NAME = "unsloth/Qwen2.5-3B-Instruct-bnb-4bit"
DATASET_PATH = "chitra_ai_train.jsonl"
OUTPUT_DIR = "chitra_ai_lora_out"

def main():
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=MODEL_NAME,
        max_seq_length=2048,
        dtype=None,
        load_in_4bit=True,
    )

    model = FastLanguageModel.get_peft_model(
        model,
        r=16,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        lora_alpha=16,
        lora_dropout=0,
        bias="none",
        use_gradient_checkpointing="unsloth",
        random_state=42,
    )

    dataset = load_dataset("json", data_files=DATASET_PATH, split="train")

    def format_chat(example):
        text = tokenizer.apply_chat_template(
            example["messages"],
            tokenize=False,
            add_generation_prompt=False,
        )
        return {"text": text}

    dataset = dataset.map(format_chat)

    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=dataset,
        dataset_text_field="text",
        max_seq_length=2048,
        args=TrainingArguments(
            per_device_train_batch_size=2,
            gradient_accumulation_steps=4,
            warmup_steps=10,
            num_train_epochs=3,
            learning_rate=2e-4,
            fp16=True,
            logging_steps=20,
            output_dir=OUTPUT_DIR,
            optim="adamw_8bit",
            report_to="none",
        ),
    )

    trainer.train()

    # Export quantized GGUF for 100% free local inference via Ollama (zero API keys)
    model.save_pretrained_gguf("chitra_ai_gguf", tokenizer, quantization_method="q4_k_m")
    print("Training complete! GGUF exported to ./chitra_ai_gguf")

if __name__ == "__main__":
    main()
