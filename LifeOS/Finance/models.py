from django.db import models
from django.conf import settings
import uuid

class PaymentReceipt(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='receipts')
    pdf_file = models.FileField(upload_to='receipts/%Y/%m/%d/')
    vector_db_id = models.CharField(max_length=255, default=uuid.uuid4, unique=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Receipt {self.id} for {self.user.email}"
